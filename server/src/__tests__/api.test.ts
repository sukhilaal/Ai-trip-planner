import crypto from "crypto";
import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../index";
import {
  verifyRazorpaySignature,
  verifyWebhookSignature,
} from "../services/payment.service";
import { generateTripSchema } from "../schemas";

describe("Trip AI Backend API & Security", () => {
  const app = createApp();

  it("GET /health returns ok status", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.service).toBe("trip-ai-backend");
  });

  it("returns 404 for unknown routes", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("rejects unauthenticated access to private routes", async () => {
    const tripsRes = await request(app).get("/api/trips");
    expect(tripsRes.status).toBe(401);

    const walletRes = await request(app).get("/api/wallet");
    expect(walletRes.status).toBe(401);

    const adminRes = await request(app).get("/api/admin/dashboard");
    expect(adminRes.status).toBe(401);
  });

  it("validates trip generation input strictly", () => {
    const invalidDates = generateTripSchema.safeParse({
      origin: "Mumbai",
      destination: "Goa",
      startDate: "2026-12-10",
      endDate: "2026-12-05",
      travelers: 2,
      budget: 20000,
      currency: "INR",
    });
    expect(invalidDates.success).toBe(false);

    const valid = generateTripSchema.safeParse({
      origin: "Mumbai",
      destination: "Goa",
      startDate: "2026-12-10",
      endDate: "2026-12-13",
      travelers: 2,
      budget: 25000,
      currency: "INR",
      preferences: ["Relaxation", "Food exploration"],
      interests: ["Beaches"],
    });
    expect(valid.success).toBe(true);
  });

  it("verifies Razorpay payment & webhook HMAC signatures accurately", () => {
    const secret = "test_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(verifyRazorpaySignature(orderId, paymentId, validSig, secret)).toBe(true);
    expect(verifyRazorpaySignature(orderId, paymentId, "bad_signature", secret)).toBe(
      false
    );

    const rawBody = Buffer.from(JSON.stringify({ event: "payment.captured" }));
    const webhookSig = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");
    expect(verifyWebhookSignature(rawBody, webhookSig, secret)).toBe(true);
    expect(verifyWebhookSignature(rawBody, "wrong_sig", secret)).toBe(false);
  });
});
