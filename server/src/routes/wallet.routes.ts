import { Router, Request, Response } from "express";
import { Prisma, TransactionType } from "@prisma/client";
import prisma from "../lib/prisma";
import { requireAuth } from "../middleware/auth.middleware";
import { validateQuery } from "../middleware/validate.middleware";
import { asyncHandler } from "../middleware/error.middleware";
import { paginationQuerySchema } from "../schemas";

const router = Router();

router.get(
  "/",
  requireAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.id;

    const [user, purchasedAgg, spentAgg, bonusAgg] = await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: { coinBalance: true },
      }),
      prisma.walletTransaction.aggregate({
        where: { userId, type: TransactionType.CREDIT_PURCHASE },
        _sum: { coinAmount: true },
      }),
      prisma.walletTransaction.aggregate({
        where: { userId, type: TransactionType.TRIP_GENERATION },
        _sum: { coinAmount: true },
      }),
      prisma.walletTransaction.aggregate({
        where: { userId, type: { in: [TransactionType.BONUS, TransactionType.TRIP_REFUND] } },
        _sum: { coinAmount: true },
      }),
    ]);

    res.status(200).json({
      success: true,
      balance: user.coinBalance,
      summary: {
        totalPurchased: purchasedAgg._sum.coinAmount ?? 0,
        totalSpent: Math.abs(spentAgg._sum.coinAmount ?? 0),
        totalBonusAndRefunds: bonusAgg._sum.coinAmount ?? 0,
      },
    });
  })
);

router.get(
  "/transactions",
  requireAuth,
  validateQuery(paginationQuerySchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, type } = req.query as unknown as {
      page: number;
      limit: number;
      type?: string;
    };

    const where: Prisma.WalletTransactionWhereInput = {
      userId: req.user!.id,
      ...(type && Object.values(TransactionType).includes(type as TransactionType)
        ? { type: type as TransactionType }
        : {}),
    };

    const [transactions, total] = await Promise.all([
      prisma.walletTransaction.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.walletTransaction.count({ where }),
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
