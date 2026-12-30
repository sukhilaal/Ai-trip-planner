import { Router, Request, Response } from "express";
import { Prisma, TransactionStatus, TransactionType, TripStatus } from "@prisma/client";
import prisma from "../lib/prisma";
import { requireAdmin, requireAuth } from "../middleware/auth.middleware";
import { validateQuery } from "../middleware/validate.middleware";
import { asyncHandler } from "../middleware/error.middleware";
import { paginationQuerySchema } from "../schemas";
import adminPackageRoutes from "./admin-package.routes";

const router = Router();

router.use(requireAuth, requireAdmin);

router.use("/packages", adminPackageRoutes);

router.get(
  "/dashboard",
  asyncHandler(async (_req: Request, res: Response) => {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      totalTrips,
      activePackages,
      revenueAgg,
      coinsPurchasedAgg,
      coinsConsumedAgg,
      recentPayments,
      recentTripsRaw,
      recentRevenueRaw,
      recentUsersRaw,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.trip.count(),
      prisma.travelPackage.count({ where: { isActive: true } }),
      prisma.transaction.aggregate({
        where: {
          type: TransactionType.CREDIT_PURCHASE,
          status: TransactionStatus.SUCCESS,
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          type: TransactionType.CREDIT_PURCHASE,
          status: TransactionStatus.SUCCESS,
        },
        _sum: { coinAmount: true },
      }),
      prisma.walletTransaction.aggregate({
        where: { type: TransactionType.TRIP_GENERATION },
        _sum: { coinAmount: true },
      }),
      prisma.transaction.findMany({
        where: { type: TransactionType.CREDIT_PURCHASE },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: {
          user: { select: { name: true, email: true } },
          coinPackage: { select: { name: true } },
        },
      }),
      prisma.trip.findMany({
        where: { createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true },
      }),
      prisma.transaction.findMany({
        where: {
          type: TransactionType.CREDIT_PURCHASE,
          status: TransactionStatus.SUCCESS,
          createdAt: { gte: sixMonthsAgo },
        },
        select: { createdAt: true, amount: true },
      }),
      prisma.user.findMany({
        where: { createdAt: { gte: sixMonthsAgo } },
        select: { createdAt: true },
      }),
    ]);

    const buckets = new Map<
      string,
      { month: string; trips: number; revenue: number; users: number }
    >();
    for (let i = 0; i < 6; i++) {
      const d = new Date(sixMonthsAgo);
      d.setMonth(sixMonthsAgo.getMonth() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleString("en-US", { month: "short", year: "2-digit" });
      buckets.set(key, { month: label, trips: 0, revenue: 0, users: 0 });
    }

    const getKey = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

    for (const t of recentTripsRaw) {
      const b = buckets.get(getKey(t.createdAt));
      if (b) b.trips += 1;
    }
    for (const r of recentRevenueRaw) {
      const b = buckets.get(getKey(r.createdAt));
      if (b) b.revenue += r.amount ?? 0;
    }
    for (const u of recentUsersRaw) {
      const b = buckets.get(getKey(u.createdAt));
      if (b) b.users += 1;
    }

    res.status(200).json({
      success: true,
      analytics: {
        totalUsers,
        totalTrips,
        totalRevenue: revenueAgg._sum.amount ?? 0,
        activePackages,
        totalCoinsPurchased: coinsPurchasedAgg._sum.coinAmount ?? 0,
        totalCoinsConsumed: Math.abs(coinsConsumedAgg._sum.coinAmount ?? 0),
        monthlySeries: Array.from(buckets.values()),
        recentPayments,
      },
    });
  })
);

router.get(
  "/users",
  validateQuery(paginationQuerySchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, search } = req.query as unknown as {
      page: number;
      limit: number;
      search?: string;
    };

    const where: Prisma.UserWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          photoURL: true,
          role: true,
          coinBalance: true,
          createdAt: true,
          lastLoginAt: true,
          _count: { select: { trips: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      users,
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
  "/trips",
  validateQuery(paginationQuerySchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, search, status } = req.query as unknown as {
      page: number;
      limit: number;
      search?: string;
      status?: string;
    };

    const where: Prisma.TripWhereInput = {
      ...(status && Object.values(TripStatus).includes(status as TripStatus)
        ? { status: status as TripStatus }
        : {}),
      ...(search
        ? {
            OR: [
              { destination: { contains: search, mode: "insensitive" } },
              { origin: { contains: search, mode: "insensitive" } },
              { user: { email: { contains: search, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

    const [trips, total] = await Promise.all([
      prisma.trip.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          origin: true,
          destination: true,
          startDate: true,
          endDate: true,
          durationDays: true,
          budget: true,
          currency: true,
          status: true,
          createdAt: true,
          user: { select: { id: true, name: true, email: true } },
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
  "/payments",
  validateQuery(paginationQuerySchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, status, type, search } = req.query as unknown as {
      page: number;
      limit: number;
      status?: string;
      type?: string;
      search?: string;
    };

    const where: Prisma.TransactionWhereInput = {
      ...(status && Object.values(TransactionStatus).includes(status as TransactionStatus)
        ? { status: status as TransactionStatus }
        : {}),
      ...(type && Object.values(TransactionType).includes(type as TransactionType)
        ? { type: type as TransactionType }
        : {}),
      ...(search
        ? {
            OR: [
              { user: { email: { contains: search, mode: "insensitive" } } },
              { razorpayOrderId: { contains: search, mode: "insensitive" } },
              { razorpayPaymentId: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, name: true, email: true } },
          coinPackage: { select: { id: true, name: true, coins: true } },
        },
      }),
      prisma.transaction.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  })
);

export default router;
