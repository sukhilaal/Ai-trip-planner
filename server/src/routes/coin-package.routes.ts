import { Router, Request, Response } from "express";
import { cacheGet, cacheSet } from "../lib/redis";
import prisma from "../lib/prisma";
import { asyncHandler } from "../middleware/error.middleware";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req: Request, res: Response) => {
    const cacheKey = "coin-packages:active";
    const cached = await cacheGet<unknown[]>(cacheKey);
    if (cached) {
      res.status(200).json({ success: true, packages: cached });
      return;
    }

    const packages = await prisma.coinPackage.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { priceInINR: "asc" }],
    });

    await cacheSet(cacheKey, packages, 300);
    res.status(200).json({ success: true, packages });
  })
);

export default router;
