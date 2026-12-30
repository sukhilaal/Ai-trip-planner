import { z } from "zod";

export const googleAuthSchema = z.object({
  idToken: z.string().min(10, "Valid Firebase ID token is required"),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
});

export const generateTripSchema = z
  .object({
    origin: z.string().trim().min(2, "Departure city is required").max(100),
    destination: z.string().trim().min(2, "Destination city is required").max(100),
    startDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
      message: "Valid start date is required",
    }),
    endDate: z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
      message: "Valid end date is required",
    }),
    travelers: z.coerce.number().int().min(1).max(25),
    budget: z.coerce.number().positive("Budget must be greater than zero").max(100_000_000),
    currency: z.enum(["INR", "USD", "EUR", "GBP", "AED", "SGD"]).default("INR"),
    preferences: z.array(z.string().trim().max(50)).max(12).default([]),
    interests: z.array(z.string().trim().max(50)).max(15).default([]),
    accommodationType: z.string().trim().max(60).optional(),
    travelStyle: z.string().trim().max(60).optional(),
    idempotencyKey: z.string().trim().min(8).max(128).optional(),
  })
  .refine(
    (data) => new Date(data.endDate).getTime() >= new Date(data.startDate).getTime(),
    {
      message: "Return date must be on or after departure date",
      path: ["endDate"],
    }
  )
  .refine(
    (data) => {
      const days =
        Math.ceil(
          (new Date(data.endDate).getTime() - new Date(data.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
        ) + 1;
      return days >= 1 && days <= 21;
    },
    {
      message: "Trip duration must be between 1 and 21 days",
      path: ["endDate"],
    }
  );

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(120).optional(),
  status: z.string().trim().max(40).optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  type: z.string().trim().max(40).optional(),
});

export const createOrderSchema = z.object({
  coinPackageId: z.string().uuid("Valid coin package ID is required"),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
});

export const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1, "Order ID is required"),
  razorpayPaymentId: z.string().min(1, "Payment ID is required"),
  razorpaySignature: z.string().min(1, "Payment signature is required"),
});

export const travelPackageSchema = z.object({
  title: z.string().trim().min(3).max(120),
  destination: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(3000),
  duration: z.string().trim().min(2).max(60),
  nights: z.coerce.number().int().min(0).max(60),
  price: z.coerce.number().positive(),
  currency: z.enum(["INR", "USD", "EUR", "GBP"]).default("INR"),
  includedServices: z.array(z.string().trim().min(1).max(200)).default([]),
  excludedServices: z.array(z.string().trim().min(1).max(200)).default([]),
  contactNumber: z.string().trim().min(7).max(20),
  imageUrl: z.string().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const updatePackageStatusSchema = z.object({
  isActive: z.boolean(),
});

export const shareTripSchema = z.object({
  isPublic: z.boolean().default(true),
});
