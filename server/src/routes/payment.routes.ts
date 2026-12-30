import { Router, Request, Response } from "express";
import { Prisma, TransactionStatus, TransactionType } from "@prisma/client";
import prisma from "../lib/prisma";
import { env } from "../config/env";
import {
  finalizeSuccessfulPayment,
  getRazorpayClient,
  isRazorpayConfigured,
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from "../services/payment.service";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { paymentRateLimiter } from "../middleware/rateLimit.middleware";
import { asyncHandler, AppError } from "../middleware/error.middleware";
import { createOrderSchema, verifyPaymentSchema } from "../schemas";

const router = Router();

router.post(
  "/create-order",
  requireAuth,
  paymentRateLimiter,
  validateBody(createOrderSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { coinPackageId, idempotencyKey } = req.body as {
      coinPackageId: string;
      idempotencyKey?: string;
    };

    const coinPackage = await prisma.coinPackage.findFirst({
      where: { id: coinPackageId, isActive: true },
    });

    if (!coinPackage) {
      throw new AppError("Selected coin package is not available", 404, "NOT_FOUND");
    }

    if (idempotencyKey) {
      const existing = await prisma.transaction.findUnique({
        where: { idempotencyKey },
      });
      if (existing && existing.userId === req.user!.id && existing.razorpayOrderId) {
        res.status(200).json({
          success: true,
          orderId: existing.razorpayOrderId,
          amount: Math.round(coinPackage.priceInINR * 100),
          currency: "INR",
          keyId: env.RAZORPAY_KEY_ID,
          package: coinPackage,
        });
        return;
      }
    }

    if (!isRazorpayConfigured()) {
      throw new AppError(
        "Razorpay payment gateway is not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.",
        503,
        "PAYMENT_NOT_CONFIGURED"
      );
    }

    const razorpay = getRazorpayClient();
    const amountPaise = Math.round(coinPackage.priceInINR * 100);
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `tripai_${Date.now()}`,
      notes: {
        userId: req.user!.id,
        coinPackageId: coinPackage.id,
        coins: String(coinPackage.coins),
      },
    });

    await prisma.transaction.create({
      data: {
        userId: req.user!.id,
        coinPackageId: coinPackage.id,
        type: TransactionType.CREDIT_PURCHASE,
        amount: coinPackage.priceInINR,
        currency: "INR",
        coinAmount: coinPackage.coins,
        status: TransactionStatus.PENDING,
        razorpayOrderId: order.id,
        idempotencyKey: idempotencyKey || null,
        description: `Coin purchase: ${coinPackage.name} (${coinPackage.coins} coins)`,
      },
    });

    res.status(201).json({
      success: true,
      orderId: order.id,
      amount: amountPaise,
      currency: "INR",
      keyId: env.RAZORPAY_KEY_ID,
      package: coinPackage,
    });
  })
);

router.post(
  "/verify",
  requireAuth,
  paymentRateLimiter,
  validateBody(verifyPaymentSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body as {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    };

    const existing = await prisma.transaction.findUnique({
      where: { razorpayOrderId },
    });
    if (!existing || existing.userId !== req.user!.id) {
      throw new AppError("Order not found for this account", 404, "ORDER_NOT_FOUND");
    }

    const isValid = verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );
    if (!isValid) {
      await prisma.transaction.update({
        where: { id: existing.id },
        data: { status: TransactionStatus.FAILED },
      });
      throw new AppError(
        "Payment signature verification failed",
        400,
        "INVALID_SIGNATURE"
      );
    }

    const result = await finalizeSuccessfulPayment({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    res.status(200).json({
      success: true,
      alreadyProcessed: result.alreadyProcessed,
      coinBalance: result.balanceAfter,
      transaction: result.transaction,
      message: result.alreadyProcessed
        ? "Payment was already verified and credited."
        : "Payment verified! Trip coins have been added to your wallet.",
    });
  })
);

router.post(
  "/webhook",
  asyncHandler(async (req: Request, res: Response) => {
    const signature = req.headers["x-razorpay-signature"] as string | undefined;
    if (!signature || !req.rawBody) {
      throw new AppError("Missing webhook signature or payload", 400, "INVALID_WEBHOOK");
    }

    if (!verifyWebhookSignature(req.rawBody, signature)) {
      throw new AppError("Invalid webhook signature", 400, "INVALID_SIGNATURE");
    }

    const payload = req.body as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            status?: string;
          };
        };
      };
    };

    const eventId =
      (req.headers["x-razorpay-event-id"] as string | undefined) ||
      `${payload.event || "unknown"}:${payload.payload?.payment?.entity?.id || Date.now()}`;

    const existingEvent = await prisma.paymentWebhookEvent.findUnique({
      where: { eventId },
    });
    if (existingEvent) {
      res.status(200).json({ success: true, duplicate: true });
      return;
    }

    await prisma.paymentWebhookEvent.create({
      data: {
        eventId,
        eventType: payload.event || "unknown",
        payload: payload as unknown as Prisma.InputJsonValue,
        processed: false,
      },
    });

    const paymentEntity = payload.payload?.payment?.entity;

    if (
      (payload.event === "payment.captured" || payload.event === "order.paid") &&
      paymentEntity?.order_id &&
      paymentEntity?.id
    ) {
      await finalizeSuccessfulPayment({
        razorpayOrderId: paymentEntity.order_id,
        razorpayPaymentId: paymentEntity.id,
      });
    } else if (payload.event === "payment.failed" && paymentEntity?.order_id) {
      await prisma.transaction.updateMany({
        where: {
          razorpayOrderId: paymentEntity.order_id,
          status: TransactionStatus.PENDING,
        },
        data: { status: TransactionStatus.FAILED },
      });
    }

    await prisma.paymentWebhookEvent.update({
      where: { eventId },
      data: { processed: true, processedAt: new Date() },
    });

    res.status(200).json({ success: true });
  })
);

export default router;
