import Redis from "ioredis";
import { env } from "../config/env";

let redisClient: Redis | null = null;
let redisAvailable = false;

export const getRedisClient = (): Redis | null => {
  if (!env.REDIS_URL) {
    return null;
  }
  if (redisClient) {
    return redisAvailable ? redisClient : null;
  }

  try {
    redisClient = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      lazyConnect: true,
      retryStrategy: (times) => {
        if (times > 3) return null;
        return Math.min(times * 500, 2000);
      },
    });

    redisClient.on("ready", () => {
      redisAvailable = true;
      console.log("Redis connected successfully");
    });

    redisClient.on("error", (err) => {
      redisAvailable = false;
      if (env.NODE_ENV !== "test") {
        console.warn("Redis unavailable, using in-memory fallback:", err.message);
      }
    });

    redisClient.on("end", () => {
      redisAvailable = false;
    });

    redisClient.connect().catch(() => {
      redisAvailable = false;
    });
  } catch {
    redisAvailable = false;
    return null;
  }

  return redisAvailable ? redisClient : null;
};

export const cacheGet = async <T>(key: string): Promise<T | null> => {
  const client = getRedisClient();
  if (!client) return null;
  try {
    const raw = await client.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

export const cacheSet = async (
  key: string,
  value: unknown,
  ttlSeconds = 300
): Promise<void> => {
  const client = getRedisClient();
  if (!client) return;
  try {
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    // Non-fatal cache write failure
  }
};

export const cacheDelete = async (key: string): Promise<void> => {
  const client = getRedisClient();
  if (!client) return;
  try {
    await client.del(key);
  } catch {
    // Non-fatal cache delete failure
  }
};

export const closeRedis = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit().catch(() => undefined);
    redisClient = null;
    redisAvailable = false;
  }
};

export const isRedisReady = (): boolean => redisAvailable;
