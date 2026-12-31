import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Calendar,
  Compass,
  Map,
  Plus,
  Sparkles,
  Wallet,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Trip } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { CoinIcon } from "@/components/CoinIcon";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const { data: tripsRes } = useQuery({
    queryKey: ["my-trips-dashboard"],
    queryFn: async () => {
      const res = await api.get<{
        trips: Trip[];
        pagination: { total: number };
      }>("/trips?limit=4&sort=newest");
      return res.data;
    },
  });

  const { data: walletRes } = useQuery({
    queryKey: ["wallet-summary"],
    queryFn: async () => {
      const res = await api.get<{
        balance: number;
        summary: {
          totalPurchased: number;
          totalSpent: number;
          totalBonusAndRefunds: number;
        };
      }>("/wallet");
      return res.data;
    },
  });

  const trips = tripsRes?.trips ?? [];
  const totalTrips = tripsRes?.pagination?.total ?? 0;
  const balance = walletRes?.balance ?? user?.coinBalance ?? 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
            Welcome back, {user?.name?.split(" ")[0] || "Traveler"}
          </h1>
          <p className="mt-1 text-sm text-[#0E4D52]/70">
            Ready to plan your next journey?
          </p>
        </div>
        <span className="btn-red-beam w-fit">
          <Link
            to="/plan"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0E4D52] px-6 text-sm font-bold text-white transition hover:bg-[#15686F]"
          >
            <Plus className="h-4 w-4" />
            Plan a New Trip
          </Link>
        </span>
      </div>

      {/* Glass Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card-light flex items-center gap-4 rounded-[2rem] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5A623]/20 text-[#0E4D52]">
            <CoinIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#0E4D52]/65">Remaining Coins</p>
            <p className="text-2xl font-extrabold text-[#0E4D52]">{balance}</p>
          </div>
        </div>
        <div className="glass-card-light flex items-center gap-4 rounded-[2rem] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0E4D52]/10 text-[#0E4D52]">
            <Map className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#0E4D52]/65">Generated Trips</p>
            <p className="text-2xl font-extrabold text-[#0E4D52]">{totalTrips}</p>
          </div>
        </div>
        <div className="glass-card-light flex items-center gap-4 rounded-[2rem] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0E4D52]/10 text-[#0E4D52]">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#0E4D52]/65">Coins Spent</p>
            <p className="text-2xl font-extrabold text-[#0E4D52]">
              {walletRes?.summary.totalSpent ?? 0}
            </p>
          </div>
        </div>
        <div className="glass-card-light flex items-center gap-4 rounded-[2rem] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#78C81E]/20 text-[#0E4D52]">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#0E4D52]/65">Trips Left</p>
            <p className="text-2xl font-extrabold text-[#0E4D52]">
              {Math.floor(balance / 50)}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Trips */}
      <div className="glass-card-light rounded-[2.25rem] p-6 sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-3xl text-[#0E4D52]">Recent Trips</h2>
          <Link
            to="/trips"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#0E4D52] transition hover:text-[#F5A623]"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {trips.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Compass className="mb-3 h-10 w-10 text-[#0E4D52]/50" />
            <p className="font-semibold text-[#0E4D52]">No trips yet</p>
            <p className="mt-1 text-sm text-[#0E4D52]/65">
              Create your first itinerary for 50 trip coins.
            </p>
            <span className="btn-red-beam mt-5">
              <Link
                to="/plan"
                className="inline-flex h-10 items-center rounded-full bg-[#0E4D52] px-6 text-sm font-bold text-white"
              >
                Plan your first trip
              </Link>
            </span>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {trips.map((trip) => (
              <Link
                key={trip.id}
                to={`/trips/${trip.id}`}
                className="group overflow-hidden rounded-[1.75rem] border border-[#0E4D52]/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-36 overflow-hidden bg-[#0E4D52]/10">
                  {trip.tripData?.heroImageUrl ? (
                    <img
                      src={trip.tripData.heroImageUrl}
                      alt={trip.destination}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[#0E4D52] text-white">
                      <Compass className="h-8 w-8 opacity-80" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-display text-2xl text-[#0E4D52]">
                      {trip.destination}
                    </p>
                    <Badge variant={trip.status === "COMPLETED" ? "success" : "warning"}>
                      {trip.status}
                    </Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#0E4D52]/65">
                    <Calendar className="h-3 w-3" />
                    {formatDate(trip.startDate)} • {trip.durationDays}d
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#0E4D52]">
                    {formatCurrency(trip.budget, trip.currency)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-5 sm:grid-cols-3">
        <Link
          to="/coins"
          className="glass-card-light rounded-[2rem] p-6 transition hover:-translate-y-1 hover:shadow-xl"
        >
          <CoinIcon className="mb-3 h-7 w-7 text-[#F5A623]" />
          <p className="font-bold text-[#0E4D52]">Buy Trip Coins</p>
          <p className="mt-1 text-sm text-[#0E4D52]/70">
            Top up coins securely with Razorpay.
          </p>
        </Link>
        <Link
          to="/transactions"
          className="glass-card-light rounded-[2rem] p-6 transition hover:-translate-y-1 hover:shadow-xl"
        >
          <Wallet className="mb-3 h-7 w-7 text-[#0E4D52]" />
          <p className="font-bold text-[#0E4D52]">Transaction History</p>
          <p className="mt-1 text-sm text-[#0E4D52]/70">
            Track bonuses, purchases, deductions, and refunds.
          </p>
        </Link>
        <Link
          to="/guides"
          className="glass-card-light rounded-[2rem] p-6 transition hover:-translate-y-1 hover:shadow-xl"
        >
          <Compass className="mb-3 h-7 w-7 text-[#F5A623]" />
          <p className="font-bold text-[#0E4D52]">Travel Guide Packages</p>
          <p className="mt-1 text-sm text-[#0E4D52]/70">
            Browse curated tours with direct WhatsApp contact.
          </p>
        </Link>
      </div>
    </div>
  );
};
