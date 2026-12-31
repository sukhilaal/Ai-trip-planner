import "dotenv/config";
import express, { Request, Response } from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env, getMissingConfigWarnings } from "./config/env";
import { closeRedis, getRedisClient, isRedisReady } from "./lib/redis";
import { globalRateLimiter } from "./middleware/rateLimit.middleware";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import authRoutes from "./routes/auth.routes";
import tripRoutes from "./routes/trip.routes";
import walletRoutes from "./routes/wallet.routes";
import coinPackageRoutes from "./routes/coin-package.routes";
import paymentRoutes from "./routes/payment.routes";
import packageRoutes from "./routes/package.routes";
import adminRoutes from "./routes/admin.routes";

export const createApp = () => {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());

  const allowedOrigins = new Set([
    ...env.FRONTEND_URL.split(",")
      .map((o) => o.trim().replace(/\/$/, ""))
      .filter(Boolean),
    "https://trip-ai-planner.vercel.app",
    "https://trip-ai-murex-alpha.vercel.app",
  ]);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, "");
        if (
          allowedOrigins.has(normalized) ||
          /^https:\/\/trip(-ai)?-[a-z0-9-]+\.vercel\.app$/i.test(normalized) ||
          (!env.IS_PROD && /^http:\/\/localhost:\d+$/.test(normalized))
        ) {
          return callback(null, true);
        }
        return callback(new Error("Origin not allowed by CORS"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Idempotency-Key"],
    })
  );

  app.use(globalRateLimiter);

  app.use(
    express.json({
      limit: "256kb",
      verify: (req: Request, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: "256kb" }));
  app.use(cookieParser());

  app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
      status: "ok",
      timestamp: new Date().toISOString(),
      service: "trip-ai-backend",
      redisConnected: isRedisReady(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/trips", tripRoutes);
  app.use("/api/wallet", walletRoutes);
  app.use("/api/coin-packages", coinPackageRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/packages", packageRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const app = createApp();

if (require.main === module) {
  getRedisClient();
  const warnings = getMissingConfigWarnings();
  if (warnings.length > 0) {
    console.warn("Configuration warnings:\n  - " + warnings.join("\n  - "));
  }

  const server = app.listen(env.PORT, () => {
    console.log(`Trip AI Backend running on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    console.log("Shutting down gracefully...");
    await closeRedis();
    server.close(() => process.exit(0));
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

export default app;
