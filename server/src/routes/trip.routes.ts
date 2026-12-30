import crypto from "crypto";
import { Router, Request, Response } from "express";
import { Prisma, TransactionType, TripStatus } from "@prisma/client";
import prisma from "../lib/prisma";
import { env } from "../config/env";
import { runTripPlannerWorkflow } from "../agents/tripPlanner.graph";
import { creditCoinsAtomic, deductCoinsAtomic } from "../services/wallet.service";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody, validateQuery } from "../middleware/validate.middleware";
import { aiRateLimiter } from "../middleware/rateLimit.middleware";
import { asyncHandler, AppError } from "../middleware/error.middleware";
import {
  generateTripSchema,
  paginationQuerySchema,
  shareTripSchema,
} from "../schemas";

const router = Router();

// Public shared trip endpoint (NEVER exposes private user information)
router.get(
  "/shared/:token",
  asyncHandler(async (req: Request, res: Response) => {
    const token = req.params.token;
    const trip = await prisma.trip.findFirst({
      where: { shareToken: token, isPublic: true },
      select: {
        id: true,
        origin: true,
        destination: true,
        startDate: true,
        endDate: true,
        durationDays: true,
        travelers: true,
        budget: true,
        currency: true,
        status: true,
        tripData: true,
        createdAt: true,
      },
    });

    if (!trip) {
      throw new AppError("Shared trip not found or sharing is disabled", 404, "NOT_FOUND");
    }

    res.status(200).json({ success: true, trip });
  })
);

router.post(
  "/generate",
  requireAuth,
  aiRateLimiter,
  validateBody(generateTripSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;
    const body = req.body as {
      origin: string;
      destination: string;
      startDate: string;
      endDate: string;
      travelers: number;
      budget: number;
      currency: string;
      preferences: string[];
      interests: string[];
      accommodationType?: string;
      travelStyle?: string;
      idempotencyKey?: string;
    };

    if (!env.GEMINI_API_KEY) {
      throw new AppError(
        "GEMINI_API_KEY is not configured on the server. Please add your Gemini API key before generating trips.",
        503,
        "AI_NOT_CONFIGURED"
      );
    }

    // Idempotency check
    if (body.idempotencyKey) {
      const existingTrip = await prisma.trip.findUnique({
        where: { idempotencyKey: body.idempotencyKey },
      });
      if (existingTrip && existingTrip.userId === userId) {
        res.status(200).json({
          success: true,
          duplicate: true,
          trip: existingTrip,
        });
        return;
      }
    }

    const start = new Date(body.startDate);
    const end = new Date(body.endDate);
    const durationDays =
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    const cost = env.TRIP_GENERATION_COST;

    // 1. Atomically deduct coins before running AI workflow
    const dedupeKey = body.idempotencyKey
      ? `trip-gen:${userId}:${body.idempotencyKey}`
      : undefined;

    await deductCoinsAtomic({
      userId,
      amount: cost,
      type: TransactionType.TRIP_GENERATION,
      description: `AI Trip Generation: ${body.origin} → ${body.destination}`,
      idempotencyKey: dedupeKey,
    });

    // 2. Create trip record in GENERATING state
    const trip = await prisma.trip.create({
      data: {
        userId,
        origin: body.origin,
        destination: body.destination,
        startDate: start,
        endDate: end,
        durationDays,
        travelers: body.travelers,
        budget: body.budget,
        currency: body.currency,
        preferences: body.preferences,
        interests: body.interests,
        accommodationType: body.accommodationType,
        travelStyle: body.travelStyle,
        status: TripStatus.GENERATING,
        idempotencyKey: body.idempotencyKey || null,
      },
    });

    // 3. Execute 5-agent LangGraph workflow
    try {
      const result = await runTripPlannerWorkflow({
        origin: body.origin,
        destination: body.destination,
        startDate: start.toISOString().split("T")[0],
        endDate: end.toISOString().split("T")[0],
        durationDays,
        travelers: body.travelers,
        budget: body.budget,
        currency: body.currency,
        preferences: body.preferences,
        interests: body.interests,
        accommodationType: body.accommodationType,
        travelStyle: body.travelStyle,
      });

      // Persist agent execution logs
      if (result.logs.length > 0) {
        await prisma.agentExecution.createMany({
          data: result.logs.map((log) => ({
            tripId: trip.id,
            agentName: log.agentName,
            status: log.status,
            executionTimeMs: log.executionTimeMs,
            errorMessage: log.errorMessage ?? null,
            metadata: (log.metadata ?? {}) as Prisma.InputJsonValue,
          })),
        });
      }

      if (result.status === "FAILED") {
        // Refund coins when core trip generation completely fails
        await creditCoinsAtomic({
          userId,
          amount: cost,
          type: TransactionType.TRIP_REFUND,
          description: `Refund for failed trip generation: ${body.destination}`,
          referenceId: trip.id,
        });

        await prisma.trip.update({
          where: { id: trip.id },
          data: {
            status: TripStatus.FAILED,
            errorMessage: result.errorMessage,
          },
        });

        throw new AppError(
          result.errorMessage ||
            "Trip generation failed. Your 50 trip coins have been refunded.",
          502,
          "TRIP_GENERATION_FAILED"
        );
      }

      const updatedTrip = await prisma.trip.update({
        where: { id: trip.id },
        data: {
          status:
            result.status === "PARTIAL"
              ? TripStatus.PARTIAL
              : TripStatus.COMPLETED,
          tripData: result.tripData as unknown as Prisma.InputJsonValue,
        },
        include: {
          agentExecutions: true,
        },
      });

      const updatedUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { coinBalance: true },
      });

      res.status(201).json({
        success: true,
        trip: updatedTrip,
        coinBalance: updatedUser?.coinBalance ?? 0,
      });
    } catch (error) {
      if (error instanceof AppError && error.code === "TRIP_GENERATION_FAILED") {
        throw error;
      }

      // Unexpected crash: refund coins & mark failed
      await creditCoinsAtomic({
        userId,
        amount: cost,
        type: TransactionType.TRIP_REFUND,
        description: `Refund for failed trip generation: ${body.destination}`,
        referenceId: trip.id,
      }).catch(() => undefined);

      await prisma.trip.update({
        where: { id: trip.id },
        data: {
          status: TripStatus.FAILED,
          errorMessage: error instanceof Error ? error.message : "Unexpected error",
        },
      });

      throw error;
    }
  })
);

router.get(
  "/",
  requireAuth,
  validateQuery(paginationQuerySchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, search, status, sort } = req.query as unknown as {
      page: number;
      limit: number;
      search?: string;
      status?: string;
      sort: "newest" | "oldest";
    };

    const where: Prisma.TripWhereInput = {
      userId: req.user!.id,
      ...(status && Object.values(TripStatus).includes(status as TripStatus)
        ? { status: status as TripStatus }
        : {}),
      ...(search
        ? {
            OR: [
              { destination: { contains: search, mode: "insensitive" } },
              { origin: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [trips, total] = await Promise.all([
      prisma.trip.findMany({
        where,
        orderBy: { createdAt: sort === "oldest" ? "asc" : "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          origin: true,
          destination: true,
          startDate: true,
          endDate: true,
          durationDays: true,
          travelers: true,
          budget: true,
          currency: true,
          status: true,
          shareToken: true,
          isPublic: true,
          createdAt: true,
          tripData: true,
        },
      }),
      prisma.trip.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      trips,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  })
);

router.get(
  "/:id",
  requireAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const trip = await prisma.trip.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
      include: { agentExecutions: { orderBy: { createdAt: "asc" } } },
    });

    if (!trip) {
      throw new AppError("Trip not found", 404, "NOT_FOUND");
    }

    res.status(200).json({ success: true, trip });
  })
);

router.delete(
  "/:id",
  requireAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const existing = await prisma.trip.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (!existing) {
      throw new AppError("Trip not found", 404, "NOT_FOUND");
    }

    await prisma.trip.delete({ where: { id: existing.id } });
    res.status(200).json({ success: true, message: "Trip deleted successfully" });
  })
);

router.post(
  "/:id/share",
  requireAuth,
  validateBody(shareTripSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { isPublic } = req.body as { isPublic: boolean };
    const existing = await prisma.trip.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
    });
    if (!existing) {
      throw new AppError("Trip not found", 404, "NOT_FOUND");
    }

    const shareToken =
      existing.shareToken || crypto.randomBytes(12).toString("base64url");

    const updated = await prisma.trip.update({
      where: { id: existing.id },
      data: { shareToken, isPublic },
      select: { id: true, shareToken: true, isPublic: true, destination: true, durationDays: true },
    });

    const shareUrl = `${env.FRONTEND_URL.replace(/\/$/, "")}/shared/${updated.shareToken}`;
    const whatsappText = encodeURIComponent(
      `Check out my ${updated.durationDays}-day AI travel plan for ${updated.destination} on Trip AI!\n${shareUrl}`
    );

    res.status(200).json({
      success: true,
      shareToken: updated.shareToken,
      isPublic: updated.isPublic,
      shareUrl,
      whatsappUrl: `https://wa.me/?text=${whatsappText}`,
    });
  })
);

export default router;
