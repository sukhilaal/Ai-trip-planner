import { Router, Request, Response } from "express";
import { Prisma, Role, TransactionStatus, TransactionType } from "@prisma/client";
import prisma from "../lib/prisma";
import { env } from "../config/env";
import { verifyFirebaseToken } from "../utils/firebase.util";
import {
  clearSessionCookie,
  setSessionCookie,
  signSessionToken,
} from "../utils/session.util";
import { asyncHandler, AppError } from "../middleware/error.middleware";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validate.middleware";
import { authRateLimiter } from "../middleware/rateLimit.middleware";
import { googleAuthSchema, updateProfileSchema } from "../schemas";

const router = Router();

router.post(
  "/google",
  authRateLimiter,
  validateBody(googleAuthSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { idToken } = req.body as { idToken: string };
    const decoded = await verifyFirebaseToken(idToken);

    if (!decoded.email) {
      throw new AppError("Google account email is required", 400, "EMAIL_REQUIRED");
    }

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const existing = await tx.user.findUnique({
        where: { firebaseUid: decoded.uid },
      });

      if (existing) {
        const updated = await tx.user.update({
          where: { id: existing.id },
          data: {
            lastLoginAt: new Date(),
            name: existing.name || decoded.name || decoded.email!.split("@")[0],
            photoURL: decoded.picture || existing.photoURL,
          },
          select: {
            id: true,
            firebaseUid: true,
            email: true,
            name: true,
            photoURL: true,
            role: true,
            coinBalance: true,
            createdAt: true,
            lastLoginAt: true,
          },
        });
        return { user: updated, isNewUser: false };
      }

      const bonusCoins = env.SIGNUP_BONUS_COINS;
      const newUser = await tx.user.create({
        data: {
          firebaseUid: decoded.uid,
          email: decoded.email!,
          name: decoded.name || decoded.email!.split("@")[0],
          photoURL: decoded.picture || null,
          role: Role.USER,
          coinBalance: bonusCoins,
          lastLoginAt: new Date(),
        },
        select: {
          id: true,
          firebaseUid: true,
          email: true,
          name: true,
          photoURL: true,
          role: true,
          coinBalance: true,
          createdAt: true,
          lastLoginAt: true,
        },
      });

      await tx.transaction.create({
        data: {
          userId: newUser.id,
          type: TransactionType.BONUS,
          coinAmount: bonusCoins,
          status: TransactionStatus.SUCCESS,
          description: "Welcome bonus — free trip coins for new user",
          idempotencyKey: `welcome-bonus:${newUser.id}`,
        },
      });

      await tx.walletTransaction.create({
        data: {
          userId: newUser.id,
          type: TransactionType.BONUS,
          coinAmount: bonusCoins,
          balanceAfter: bonusCoins,
          status: TransactionStatus.SUCCESS,
          description: "Welcome bonus — free trip coins for new user",
        },
      });

      return { user: newUser, isNewUser: true };
    });

    const sessionToken = signSessionToken({
      userId: result.user.id,
      firebaseUid: result.user.firebaseUid,
      email: result.user.email,
      role: result.user.role,
    });

    setSessionCookie(res, sessionToken);

    res.status(result.isNewUser ? 201 : 200).json({
      success: true,
      isNewUser: result.isNewUser,
      user: result.user,
    });
  })
);

router.post("/logout", (_req: Request, res: Response) => {
  clearSessionCookie(res);
  res.status(200).json({ success: true, message: "Signed out successfully" });
});

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        firebaseUid: true,
        email: true,
        name: true,
        photoURL: true,
        role: true,
        coinBalance: true,
        createdAt: true,
        lastLoginAt: true,
        _count: {
          select: { trips: true },
        },
      },
    });
    res.status(200).json({ success: true, user });
  })
);

router.patch(
  "/profile",
  requireAuth,
  validateBody(updateProfileSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { name } = req.body as { name: string };
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: { name },
      select: {
        id: true,
        email: true,
        name: true,
        photoURL: true,
        role: true,
        coinBalance: true,
        createdAt: true,
        lastLoginAt: true,
      },
    });
    res.status(200).json({ success: true, user });
  })
);

export default router;
