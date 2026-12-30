import { Prisma, TransactionStatus, TransactionType } from "@prisma/client";
import prisma from "../lib/prisma";
import { AppError } from "../middleware/error.middleware";

export const deductCoinsAtomic = async (params: {
  userId: string;
  amount: number;
  type: TransactionType;
  description: string;
  referenceId?: string;
  idempotencyKey?: string;
}) => {
  const { userId, amount, type, description, referenceId, idempotencyKey } = params;
  if (amount <= 0) {
    throw new AppError("Deduction amount must be positive", 400);
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    if (idempotencyKey) {
      const existing = await tx.transaction.findUnique({
        where: { idempotencyKey },
      });
      if (existing) {
        return { duplicate: true, transaction: existing };
      }
    }

    const updated = await tx.user.updateMany({
      where: {
        id: userId,
        coinBalance: { gte: amount },
      },
      data: {
        coinBalance: { decrement: amount },
      },
    });

    if (updated.count === 0) {
      throw new AppError(
        `Insufficient trip coins. You need ${amount} coins to generate a trip.`,
        402,
        "INSUFFICIENT_COINS"
      );
    }

    const user = await tx.user.findUniqueOrThrow({
      where: { id: userId },
      select: { coinBalance: true },
    });

    const transaction = await tx.transaction.create({
      data: {
        userId,
        type,
        coinAmount: -amount,
        status: TransactionStatus.SUCCESS,
        description,
        idempotencyKey: idempotencyKey || null,
      },
    });

    await tx.walletTransaction.create({
      data: {
        userId,
        type,
        coinAmount: -amount,
        balanceAfter: user.coinBalance,
        status: TransactionStatus.SUCCESS,
        referenceId: referenceId ?? transaction.id,
        description,
      },
    });

    return { duplicate: false, transaction, balanceAfter: user.coinBalance };
  });
};

export const creditCoinsAtomic = async (params: {
  userId: string;
  amount: number;
  type: TransactionType;
  description: string;
  referenceId?: string;
}) => {
  const { userId, amount, type, description, referenceId } = params;
  if (amount <= 0) {
    throw new AppError("Credit amount must be positive", 400);
  }

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: { coinBalance: { increment: amount } },
      select: { coinBalance: true },
    });

    await tx.transaction.create({
      data: {
        userId,
        type,
        coinAmount: amount,
        status: TransactionStatus.SUCCESS,
        description,
      },
    });

    await tx.walletTransaction.create({
      data: {
        userId,
        type,
        coinAmount: amount,
        balanceAfter: user.coinBalance,
        status: TransactionStatus.SUCCESS,
        referenceId,
        description,
      },
    });

    return { balanceAfter: user.coinBalance };
  });
};
