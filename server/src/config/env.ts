import "dotenv/config";

const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_PROD: process.env.NODE_ENV === "production",
  PORT: parseNumber(process.env.PORT, 3001),
  FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
  SESSION_SECRET:
    process.env.SESSION_SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-only-trip-ai-session-secret-change-in-production"),
  DATABASE_URL: process.env.DATABASE_URL || "",
  REDIS_URL: process.env.REDIS_URL || "",

  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || "",
  FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || "",
  FIREBASE_PRIVATE_KEY: (process.env.FIREBASE_PRIVATE_KEY || "").replace(
    /\\n/g,
    "\n"
  ),

  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",

  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || "",
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || "",
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || "",

  UNSPLASH_ACCESS_KEY: process.env.UNSPLASH_ACCESS_KEY || "",
  PEXELS_API_KEY: process.env.PEXELS_API_KEY || "",

  SIGNUP_BONUS_COINS: parseNumber(process.env.SIGNUP_BONUS_COINS, 150),
  TRIP_GENERATION_COST: parseNumber(process.env.TRIP_GENERATION_COST, 50),
} as const;

export const getMissingConfigWarnings = (): string[] => {
  const warnings: string[] = [];
  if (!env.DATABASE_URL) warnings.push("DATABASE_URL is missing");
  if (!env.SESSION_SECRET) warnings.push("SESSION_SECRET is missing");
  if (
    !env.FIREBASE_PROJECT_ID ||
    !env.FIREBASE_CLIENT_EMAIL ||
    !env.FIREBASE_PRIVATE_KEY
  ) {
    warnings.push("Firebase Admin SDK credentials are incomplete");
  }
  if (!env.GEMINI_API_KEY) warnings.push("GEMINI_API_KEY is missing");
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    warnings.push("Razorpay credentials are missing");
  }
  return warnings;
};
