import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { CoinPackage } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CoinIcon } from "@/components/CoinIcon";
import { AnimatedGlobeLogo } from "@/components/AnimatedGlobeLogo";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const LOADING_MESSAGES = [
  "Connecting to payment gateway…",
  "Securing your coin package…",
  "Creating order reference…",
  "Opening checkout window…",
];

const formatTimer = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export const BuyCoinsPage: React.FC = () => {
  const { user, updateCoinBalance } = useAuth();
  const navigate = useNavigate();

  const [processingId, setProcessingId] = useState<string | null>(null);
  const [overlayPhase, setOverlayPhase] = useState<"idle" | "creating" | "verifying">("idle");
  const [loadStep, setLoadStep] = useState(0);
  const [loadProgress, setLoadProgress] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(300); // 5:00 checkout timer
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const { data: packages = [], isLoading } = useQuery({
    queryKey: ["coin-packages"],
    queryFn: async () => {
      const res = await api.get<{ packages: CoinPackage[] }>("/coin-packages");
      return res.data.packages;
    },
  });

  // Animated progress & rotating step labels while loading overlay is active
  useEffect(() => {
    if (overlayPhase === "idle") {
      setLoadProgress(0);
      setLoadStep(0);
      return;
    }

    setLoadProgress(12);
    const progressTimer = setInterval(() => {
      setLoadProgress((prev) => (prev < 92 ? prev + 6 : prev));
    }, 350);

    const stepTimer = setInterval(() => {
      setLoadStep((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1300);

    const countdown = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(progressTimer);
      clearInterval(stepTimer);
      clearInterval(countdown);
    };
  }, [overlayPhase]);

  const handlePurchase = async (pkg: CoinPackage) => {
    if (!user) {
      navigate("/login", { state: { from: "/coins" } });
      return;
    }

    setStatusMsg(null);
    setProcessingId(pkg.id);
    setSecondsLeft(300);
    setOverlayPhase("creating");

    try {
      const orderRes = await api.post<{
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
      }>("/payments/create-order", {
        coinPackageId: pkg.id,
        idempotencyKey:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `ord_${Date.now()}_${pkg.id}`,
      });

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay Checkout script failed to load. Please refresh and try again."
        );
      }

      setLoadProgress(100);
      setOverlayPhase("idle");

      const rzp = new window.Razorpay({
        key: orderRes.data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: orderRes.data.amount,
        currency: orderRes.data.currency,
        name: "Trip AI",
        description: `${pkg.name} — ${pkg.coins} Trip Coins`,
        order_id: orderRes.data.orderId,
        prefill: {
          name: user.name || "",
          email: user.email,
        },
        theme: {
          color: "#0E4D52",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setOverlayPhase("verifying");
          try {
            const verifyRes = await api.post<{
              coinBalance: number;
              message: string;
            }>("/payments/verify", {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            updateCoinBalance(verifyRes.data.coinBalance);
            setStatusMsg({
              type: "success",
              text: verifyRes.data.message || "Coins added to your wallet!",
            });
          } catch (verifyErr) {
            setStatusMsg({
              type: "error",
              text: getApiErrorMessage(verifyErr, "Payment verification failed."),
            });
          } finally {
            setOverlayPhase("idle");
            setProcessingId(null);
          }
        },
        modal: {
          ondismiss: () => {
            setOverlayPhase("idle");
            setProcessingId(null);
          },
        },
      });

      rzp.open();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: getApiErrorMessage(err, "Unable to initiate payment."),
      });
      setOverlayPhase("idle");
      setProcessingId(null);
    }
  };

  return (
    <div className="relative mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      {/* Full-screen frosted-glass payment loading overlay + live countdown timer */}
      <AnimatePresence>
        {overlayPhase !== "idle" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#083438]/65 px-4 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md rounded-[2.25rem] border border-white/30 bg-[#0E4D52]/85 p-8 text-center text-white shadow-2xl backdrop-blur-2xl"
            >
              <div className="mb-4 flex justify-center">
                <AnimatedGlobeLogo size={54} showWordmark />
              </div>

              <h2 className="font-display text-3xl text-white">
                {overlayPhase === "verifying"
                  ? "Verifying Payment"
                  : "Preparing Checkout"}
              </h2>

              <p className="mt-2 min-h-[20px] text-sm text-white/80">
                {overlayPhase === "verifying"
                  ? "Confirming transaction & crediting your wallet…"
                  : LOADING_MESSAGES[loadStep]}
              </p>

              {/* Animated progress bar */}
              <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-white/15">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#F5A623] via-[#FDE68A] to-[#78C81E]"
                  animate={{ width: `${loadProgress}%` }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                />
              </div>

              {/* Countdown timer pill */}
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-semibold tabular-nums text-[#FDE68A]">
                <Clock className="h-4 w-4" />
                Session timer: {formatTimer(secondsLeft)}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center">
        <Badge className="mb-3 bg-[#F5A623]/15 text-[#0E4D52]">Trip Coins</Badge>
        <h1 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
          Top Up Your Trip Coins
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Each trip itinerary costs 50 coins. Purchase securely via Razorpay.
        </p>
        {user && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#F5A623]/40 bg-[#F5A623]/12 px-4 py-1.5 text-sm font-semibold text-[#0E4D52]">
            <CoinIcon className="h-4 w-4 text-[#0E4D52]" />
            Remaining credits: {user.coinBalance}
          </div>
        )}
      </div>

      {statusMsg && (
        <div
          className={`mx-auto flex max-w-xl items-start gap-2.5 rounded-2xl border p-4 text-sm ${
            statusMsg.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-[2rem] border border-[#0E4D52]/10 bg-white/70 p-6"
            >
              <div className="h-6 w-1/2 rounded-full bg-[#0E4D52]/10" />
              <div className="mt-3 h-4 w-4/5 rounded-full bg-[#0E4D52]/10" />
              <div className="mt-8 h-10 w-2/3 rounded-full bg-[#0E4D52]/10" />
              <div className="mt-10 h-11 w-full rounded-full bg-[#0E4D52]/10" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              className={`relative flex flex-col justify-between rounded-[2rem] transition hover:-translate-y-1 hover:shadow-xl ${
                pkg.isPopular ? "border-2 border-[#0E4D52] shadow-md" : ""
              }`}
            >
              {pkg.badge && (
                <Badge
                  className="absolute -top-3 left-6"
                  variant={pkg.isPopular ? "default" : "accent"}
                >
                  {pkg.badge}
                </Badge>
              )}
              <CardHeader>
                <CardTitle className="font-sans text-xl">{pkg.name}</CardTitle>
                <CardDescription>{pkg.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <p className="font-sans text-4xl font-extrabold text-[#0E4D52]">
                    {formatCurrency(pkg.priceInINR, "INR")}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-[#0E4D52]">
                    <CoinIcon className="h-4 w-4 text-[#0E4D52]" />
                    {pkg.coins} Coins ({Math.floor(pkg.coins / 50)} trips)
                  </p>
                </div>

                <Button
                  className="w-full rounded-full"
                  variant={pkg.isPopular ? "default" : "outline"}
                  disabled={processingId !== null}
                  onClick={() => handlePurchase(pkg)}
                >
                  {processingId === pkg.id && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {user ? "Buy with Razorpay" : "Sign in to Buy"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="flex flex-col items-center justify-center gap-2 text-center text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Secured by Razorpay Checkout.
        </p>
        {user && (
          <Link to="/transactions" className="text-primary underline-offset-4 hover:underline">
            View transaction history →
          </Link>
        )}
      </div>
    </div>
  );
};
