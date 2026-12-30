import jwt from "jsonwebtoken";
import { Response } from "express";
import { env } from "../config/env";
import { Role } from "@prisma/client";

export const SESSION_COOKIE_NAME = "session";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface SessionPayload {
  userId: string;
  firebaseUid: string;
  email: string;
  role: Role;
}

const getSecret = (): string => {
  if (!env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET environment variable must be set");
  }
  return env.SESSION_SECRET;
};

export const signSessionToken = (payload: SessionPayload): string => {
  return jwt.sign(payload, getSecret(), {
    expiresIn: "7d",
    issuer: "trip-ai",
  });
};

export const verifySessionToken = (token: string): SessionPayload => {
  return jwt.verify(token, getSecret(), {
    issuer: "trip-ai",
  }) as SessionPayload;
};

export const setSessionCookie = (res: Response, token: string): void => {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.IS_PROD,
    sameSite: env.IS_PROD ? "none" : "lax",
    maxAge: SESSION_MAX_AGE_MS,
    path: "/",
  });
};

export const clearSessionCookie = (res: Response): void => {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: env.IS_PROD,
    sameSite: env.IS_PROD ? "none" : "lax",
    path: "/",
  });
};
