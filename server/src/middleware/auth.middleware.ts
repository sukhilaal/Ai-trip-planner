import { Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import prisma from "../lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "../utils/session.util";
import { AppError } from "./error.middleware";

export interface AuthenticatedUser {
  id: string;
  firebaseUid: string;
  email: string;
  name: string | null;
  photoURL: string | null;
  role: Role;
  coinBalance: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      rawBody?: Buffer;
    }
  }
}

export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const cookieToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : undefined;

    const token = cookieToken || bearerToken;
    if (!token) {
      throw new AppError("Authentication required. Please sign in.", 401, "UNAUTHORIZED");
    }

    let payload;
    try {
      payload = verifySessionToken(token);
    } catch {
      throw new AppError("Session expired or invalid. Please sign in again.", 401, "INVALID_SESSION");
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        firebaseUid: true,
        email: true,
        name: true,
        photoURL: true,
        role: true,
        coinBalance: true,
      },
    });

    if (!user) {
      throw new AppError("User account not found.", 401, "UNAUTHORIZED");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireAdmin = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    next(new AppError("Authentication required.", 401, "UNAUTHORIZED"));
    return;
  }
  if (req.user.role !== Role.ADMIN) {
    next(new AppError("Admin privileges required.", 403, "FORBIDDEN"));
    return;
  }
  next();
};
