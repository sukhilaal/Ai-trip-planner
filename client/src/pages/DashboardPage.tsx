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
import { CoinIcon } from "@/components/CoinIcon";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Trip } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {user?.name?.split(" ")[0] || "Traveler"}
          </h1>
          <p className="mt-1 text-muted-foreground">
            Ready to plan your next adventure with our multi-agent AI planner?
          </p>
        </div>
        <Button size="lg" asChild>
          <Link to="/plan">
            <Plus className="h-4 w-4" />
            Plan a New Trip
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5A623]/15 text-[#0E4D52]">
              <CoinIcon className="h-6 w-6 text-[#F5A623]" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Available Coins</p>
              <p className="text-2xl font-bold">
                {walletRes?.balance ?? user?.coinBalance ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Map className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Generated Trips</p>
              <p className="text-2xl font-bold">{totalTrips}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Coins Spent</p>
              <p className="text-2xl font-bold">
                {walletRes?.summary.totalSpent ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Trips Left</p>
              <p className="text-2xl font-bold">
                {Math.floor((walletRes?.balance ?? user?.coinBalance ?? 0) / 50)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Trips */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Trips</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/trips">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {trips.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Compass className="mb-3 h-10 w-10 text-muted-foreground" />
              <p className="font-semibold">No trips yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create your first AI-powered itinerary for 50 trip coins.
              </p>
              <Button className="mt-4" asChild>
                <Link to="/plan">Plan your first trip</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {trips.map((trip) => (
                <Link
                  key={trip.id}
                  to={`/trips/${trip.id}`}
                  className="group overflow-hidden rounded-xl border bg-card transition hover:shadow-md"
                >
                  <div className="h-32 overflow-hidden bg-muted">
                    {trip.tripData?.heroImageUrl ? (
                      <img
                        src={trip.tripData.heroImageUrl}
                        alt={trip.destination}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-teal-700 to-teal-900 text-white">
                        <Compass className="h-8 w-8 opacity-80" />
                      </div>
                    )}
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold">{trip.destination}</p>
                      <Badge variant={trip.status === "COMPLETED" ? "success" : "warning"}>
                        {trip.status}
                      </Badge>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(trip.startDate)} • {trip.durationDays}d
                    </p>
                    <p className="mt-1 text-xs font-medium text-primary">
                      {formatCurrency(trip.budget, trip.currency)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/coins" className="rounded-2xl border bg-card p-5 transition hover:shadow-md">
          <CoinIcon className="mb-2 h-6 w-6 text-[#F5A623]" />
          <p className="font-semibold">Buy Trip Coins</p>
          <p className="mt-1 text-sm text-muted-foreground">
            ₹199 for 500 coins via secure Razorpay checkout.
          </p>
        </Link>
        <Link to="/transactions" className="rounded-2xl border bg-card p-5 transition hover:shadow-md">
          <Wallet className="mb-2 h-6 w-6 text-primary" />
          <p className="font-semibold">Transaction History</p>
          <p className="mt-1 text-sm text-muted-foreground">
            View every credit purchase, bonus, refund, and trip deduction.
          </p>
        </Link>
        <Link to="/guides" className="rounded-2xl border bg-card p-5 transition hover:shadow-md">
          <Compass className="mb-2 h-6 w-6 text-accent" />
          <p className="font-semibold">Travel Guide Packages</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse curated tour packages with direct WhatsApp guide contact.
          </p>
        </Link>
      </div>
    </div>
  );
};
