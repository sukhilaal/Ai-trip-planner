import { Router, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import prisma from "../lib/prisma";
import { asyncHandler, AppError } from "../middleware/error.middleware";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const destination =
      typeof req.query.destination === "string" ? req.query.destination.trim() : "";

    const where: Prisma.TravelPackageWhereInput = {
      isActive: true,
      ...(destination
        ? { destination: { contains: destination, mode: "insensitive" } }
        : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: "insensitive" } },
              { destination: { contains: search, mode: "insensitive" } },
              { description: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const packages = await prisma.travelPackage.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({ success: true, packages });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const pkg = await prisma.travelPackage.findFirst({
      where: { id: req.params.id, isActive: true },
    });
    if (!pkg) {
      throw new AppError("Travel package not found", 404, "NOT_FOUND");
    }
    res.status(200).json({ success: true, package: pkg });
  })
);

export default router;
