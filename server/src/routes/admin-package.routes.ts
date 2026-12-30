import { Router, Request, Response } from "express";
import prisma from "../lib/prisma";
import { validateBody } from "../middleware/validate.middleware";
import { asyncHandler, AppError } from "../middleware/error.middleware";
import { travelPackageSchema, updatePackageStatusSchema } from "../schemas";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req: Request, res: Response) => {
    const packages = await prisma.travelPackage.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.status(200).json({ success: true, packages });
  })
);

router.post(
  "/",
  validateBody(travelPackageSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const data = req.body;
    const pkg = await prisma.travelPackage.create({
      data: {
        ...data,
        imageUrl: data.imageUrl || null,
      },
    });
    res.status(201).json({ success: true, package: pkg });
  })
);

router.put(
  "/:id",
  validateBody(travelPackageSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const existing = await prisma.travelPackage.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) {
      throw new AppError("Travel package not found", 404, "NOT_FOUND");
    }

    const data = req.body;
    const pkg = await prisma.travelPackage.update({
      where: { id: req.params.id },
      data: {
        ...data,
        imageUrl: data.imageUrl || null,
      },
    });
    res.status(200).json({ success: true, package: pkg });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req: Request, res: Response) => {
    const existing = await prisma.travelPackage.findUnique({
      where: { id: req.params.id },
    });
    if (!existing) {
      throw new AppError("Travel package not found", 404, "NOT_FOUND");
    }

    await prisma.travelPackage.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: "Travel package deleted" });
  })
);

router.patch(
  "/:id/status",
  validateBody(updatePackageStatusSchema),
  asyncHandler(async (req: Request, res: Response) => {
    const { isActive } = req.body as { isActive: boolean };
    const pkg = await prisma.travelPackage.update({
      where: { id: req.params.id },
      data: { isActive },
    });
    res.status(200).json({ success: true, package: pkg });
  })
);

export default router;
