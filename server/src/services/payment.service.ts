import crypto from "crypto";
import Razorpay from "razorpay";
import { Prisma, TransactionStatus, TransactionType } from "@prisma/client";
import { env } from "../config/env";
import prisma from "../lib/prisma";
import { AppError } from "../middleware/error.middleware";

let razorpayInstance: Razorpay | null = null;

export const isRazorpayConfigured = (): boolean =>
  Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);

export const getRazorpayClient = (): Razorpay => {
  if (!isRazorpayConfigured()) {
    throw new AppError(
      "Razorpay is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.",
      503,
      "PAYMENT_NOT_CONFIGURED"
    );
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
};

export const verifyRazorpaySignature = (
  orderId: string,
  paymentId: string,
  signature: string,
  secret = env.RAZORPAY_KEY_SECRET
): boolean => {
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
};

export const verifyWebhookSignature = (
  rawBody: Buffer,
  signature: string,
  secret = env.RAZORPAY_WEBHOOK_SECRET
): boolean => {
  if (!secret || !rawBody || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
};

export const finalizeSuccessfulPayment = async (params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature?: string;
}) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = params;

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const transaction = await tx.transaction.findUnique({
      where: { razorpayOrderId },
      include: { coinPackage: true },
    });

    if (!transaction) {
      throw new AppError("Payment order not found", 404, "ORDER_NOT_FOUND");
    }

    if (transaction.status === TransactionStatus.SUCCESS) {
      const user = await tx.user.findUniqueOrThrow({
        where: { id: transaction.userId },
        select: { coinBalance: true },
      });
      return {
        alreadyProcessed: true,
        transaction,
        balanceAfter: user.coinBalance,
      };
    }

    // Atomic conditional update to prevent double-crediting under race conditions
    const claimed = await tx.transaction.updateMany({
      where: {
        id: transaction.id,
        status: { not: TransactionStatus.SUCCESS },
      },
      data: {
        status: TransactionStatus.SUCCESS,
        razorpayPaymentId,
        ...(razorpaySignature ? { razorpaySignature } : {}),
      },
    });

    if (claimed.count === 0) {
      const user = await tx.user.findUniqueOrThrow({
        where: { id: transaction.userId },
        select: { coinBalance: true },
      });
      return {
        alreadyProcessed: true,
        transaction,
        balanceAfter: user.coinBalance,
      };
    }

    const updatedUser = await tx.user.update({
      where: { id: transaction.userId },
      data: {
        coinBalance: { increment: transaction.coinAmount },
      },
      select: { coinBalance: true },
    });

    await tx.walletTransaction.create({
      data: {
        userId: transaction.userId,
        type: TransactionType.CREDIT_PURCHASE,
        coinAmount: transaction.coinAmount,
        balanceAfter: updatedUser.coinBalance,
        status: TransactionStatus.SUCCESS,
        referenceId: transaction.id,
        description: `Purchased ${transaction.coinPackage?.name ?? `${transaction.coinAmount} coins`}`,
      },
    });

    const refreshedTx = await tx.transaction.findUniqueOrThrow({
      where: { id: transaction.id },
    });

    return {
      alreadyProcessed: false,
      transaction: refreshedTx,
      balanceAfter: updatedUser.coinBalance,
    };
  });
};
