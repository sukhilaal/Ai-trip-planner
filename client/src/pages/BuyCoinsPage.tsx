import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { CoinIcon } from "@/components/CoinIcon";
import { Link, useNavigate } from "react-router-dom";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { CoinPackage } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export const BuyCoinsPage: React.FC = () => {
  const { user, updateCoinBalance } = useAuth();
  const navigate = useNavigate();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const { data: packages = [], isLoading } = useQuery({
    queryKey: ["coin-packages"],
    queryFn: async () => {
      const res = await api.get<{ packages: CoinPackage[] }>("/coin-packages");
      return res.data.packages;
    },
  });

  const handlePurchase = async (pkg: CoinPackage) => {
    if (!user) {
      navigate("/login", { state: { from: "/coins" } });
      return;
    }

    setStatusMsg(null);
    setProcessingId(pkg.id);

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
          color: "#0f766e",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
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
            setProcessingId(null);
          }
        },
        modal: {
          ondismiss: () => setProcessingId(null),
        },
      });

      rzp.open();
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: getApiErrorMessage(err, "Unable to initiate payment."),
      });
      setProcessingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <div className="text-center">
        <Badge className="mb-3 bg-amber-100 text-amber-900">Trip Coins Wallet</Badge>
        <h1 className="text-3xl font-bold sm:text-4xl">Top Up Your Trip Coins</h1>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Each AI trip generation costs 50 coins. Purchase securely via Razorpay —
          coins are credited only after server-side signature verification.
        </p>
        {user && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#F5A623]/40 bg-[#F5A623]/12 px-4 py-1.5 text-sm font-semibold text-[#0E4D52]">
            <CoinIcon className="h-4 w-4 text-[#F5A623]" />
            Remaining credits: {user.coinBalance}
          </div>
        )}
      </div>

      {statusMsg && (
        <div
          className={`mx-auto flex max-w-xl items-start gap-2.5 rounded-xl border p-4 text-sm ${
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
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              className={`relative flex flex-col justify-between transition hover:shadow-lg ${
                pkg.isPopular ? "border-2 border-primary shadow-md" : ""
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
                <CardTitle className="text-xl">{pkg.name}</CardTitle>
                <CardDescription>{pkg.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <p className="font-display text-4xl font-extrabold">
                    {formatCurrency(pkg.priceInINR, "INR")}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#0E4D52]">
                    <CoinIcon className="h-4 w-4 text-[#F5A623]" />
                    {pkg.coins} Coins ({Math.floor(pkg.coins / 50)} trips)
                  </p>
                </div>

                <Button
                  className="w-full"
                  variant={pkg.isPopular ? "default" : "outline"}
                  disabled={processingId !== null}
                  onClick={() => handlePurchase(pkg)}
                >
                  {processingId === pkg.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null}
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
