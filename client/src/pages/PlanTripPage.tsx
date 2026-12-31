import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { CoinIcon } from "@/components/CoinIcon";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Trip } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const PREFERENCE_OPTIONS = [
  "Adventure",
  "Relaxation",
  "Cultural experiences",
  "Food exploration",
  "Nature",
  "Shopping",
  "Historical attractions",
];

const AGENT_STEPS = [
  "Research Agent — gathering destination insights & top attractions",
  "Itinerary Agent — building balanced day-wise schedule",
  "Budget Agent — calculating category & daily expense breakdown",
  "Map Agent — resolving coordinates & Google Maps links",
  "Image Agent — fetching destination photography",
];

const formSchema = z
  .object({
    origin: z.string().trim().min(2, "Departure city is required"),
    destination: z.string().trim().min(2, "Destination city is required"),
    startDate: z.string().min(1, "Departure date is required"),
    endDate: z.string().min(1, "Return date is required"),
    travelers: z.coerce.number().int().min(1, "At least 1 traveler").max(25),
    budget: z.coerce.number().positive("Budget must be positive"),
    currency: z.enum(["INR", "USD", "EUR", "GBP", "AED", "SGD"]),
    accommodationType: z.string().optional(),
    travelStyle: z.string().optional(),
  })
  .refine((d) => new Date(d.endDate) >= new Date(d.startDate), {
    message: "Return date must be on or after departure date",
    path: ["endDate"],
  });

type FormValues = z.infer<typeof formSchema>;

export const PlanTripPage: React.FC = () => {
  const { user, updateCoinBalance } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([
    "Cultural experiences",
    "Food exploration",
  ]);
  const [interestsText, setInterestsText] = useState("Local markets, scenic viewpoints");
  const [showSummary, setShowSummary] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [activeAgentIdx, setActiveAgentIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];
  const threeDaysLater = new Date(Date.now() + 3 * 86400000)
    .toISOString()
    .split("T")[0];

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      origin: searchParams.get("origin") || "",
      destination: searchParams.get("destination") || "",
      startDate: searchParams.get("startDate") || today,
      endDate: searchParams.get("endDate") || threeDaysLater,
      travelers: Number(searchParams.get("travelers")) || 2,
      budget: 25000,
      currency: "INR",
      accommodationType: "Mid-range hotel",
      travelStyle: "Balanced",
    },
  });

  const togglePref = (pref: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const onReview = () => {
    setError(null);
    setShowSummary(true);
  };

  const onConfirmGenerate = async () => {
    const values = getValues();
    setError(null);
    setGenerating(true);
    setActiveAgentIdx(0);

    const timer = setInterval(() => {
      setActiveAgentIdx((prev) => Math.min(prev + 1, AGENT_STEPS.length - 1));
    }, 5500);

    try {
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `trip_${Date.now()}_${Math.random().toString(36).slice(2)}`;

      const res = await api.post<{
        success: boolean;
        trip: Trip;
        coinBalance?: number;
      }>("/trips/generate", {
        ...values,
        preferences: selectedPrefs,
        interests: interestsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        idempotencyKey,
      });

      if (typeof res.data.coinBalance === "number") {
        updateCoinBalance(res.data.coinBalance);
      }

      navigate(`/trips/${res.data.trip.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to generate trip. Please try again."));
      setShowSummary(false);
    } finally {
      clearInterval(timer);
      setGenerating(false);
    }
  };

  if (generating) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-12">
        <Card className="w-full shadow-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
            <CardTitle className="text-2xl">
              Crafting your {getValues("destination")} Trip
            </CardTitle>
            <CardDescription>
              Our five LangGraph AI agents are collaborating in sequence. This
              typically takes 20–45 seconds.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {AGENT_STEPS.map((step, idx) => (
              <div
                key={step}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm transition ${
                  idx < activeAgentIdx
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : idx === activeAgentIdx
                      ? "border-primary/40 bg-primary/5 font-medium text-primary"
                      : "text-muted-foreground"
                }`}
              >
                {idx < activeAgentIdx ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : idx === activeAgentIdx ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <span className="h-4 w-4 shrink-0 rounded-full border-2 border-muted-foreground/30" />
                )}
                <span>{step}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  const values = getValues();
  const insufficientCoins = (user?.coinBalance ?? 0) < 50;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Plan a Trip</h1>
          <p className="mt-1 text-muted-foreground">
            Tell us your preferences and our 5 AI agents will build a complete plan.
          </p>
        </div>
        <Badge className="w-fit gap-1.5 bg-[#F5A623]/15 px-3 py-1.5 text-sm text-[#0E4D52]">
          <CoinIcon className="h-4 w-4 text-[#F5A623]" />
          Cost: 50 • Remaining: {user?.coinBalance ?? 0}
        </Badge>
      </div>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {showSummary ? (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Review Your Trip Request</CardTitle>
            <CardDescription>
              Confirm your details before deducting 50 trip coins and launching the AI
              agents.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 rounded-xl bg-muted/60 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Route</p>
                <p className="font-semibold">
                  {values.origin} → {values.destination}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Dates</p>
                <p className="font-semibold">
                  {values.startDate} to {values.endDate}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Travelers</p>
                <p className="font-semibold">{values.travelers} person(s)</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Budget</p>
                <p className="font-semibold">
                  {formatCurrency(Number(values.budget), values.currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Style & Stay</p>
                <p className="font-semibold">
                  {values.travelStyle} • {values.accommodationType}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Preferences</p>
                <p className="font-semibold">
                  {selectedPrefs.join(", ") || "Balanced"}
                </p>
              </div>
            </div>

            {insufficientCoins && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-sm text-amber-900">
                You need at least <strong>50 coins</strong> to generate a trip. Please
                top up on the Buy Coins page first.
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => setShowSummary(false)}>
                Edit Details
              </Button>
              <Button
                onClick={onConfirmGenerate}
                disabled={insufficientCoins}
              >
                <Sparkles className="h-4 w-4" />
                Generate Trip (50 Coins)
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit(onReview)} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="origin">Departure City</Label>
                  <Input
                    id="origin"
                    placeholder="e.g. Mumbai"
                    {...register("origin")}
                  />
                  {errors.origin && (
                    <p className="text-xs text-destructive">{errors.origin.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="destination">Destination City</Label>
                  <Input
                    id="destination"
                    placeholder="e.g. Jaipur"
                    {...register("destination")}
                  />
                  {errors.destination && (
                    <p className="text-xs text-destructive">
                      {errors.destination.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="startDate">Departure Date</Label>
                  <Input id="startDate" type="date" {...register("startDate")} />
                  {errors.startDate && (
                    <p className="text-xs text-destructive">
                      {errors.startDate.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="endDate">Return Date</Label>
                  <Input id="endDate" type="date" {...register("endDate")} />
                  {errors.endDate && (
                    <p className="text-xs text-destructive">{errors.endDate.message}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="travelers">Travelers</Label>
                  <Input
                    id="travelers"
                    type="number"
                    min={1}
                    max={25}
                    {...register("travelers")}
                  />
                  {errors.travelers && (
                    <p className="text-xs text-destructive">
                      {errors.travelers.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="budget">Total Budget</Label>
                  <Input
                    id="budget"
                    type="number"
                    min={100}
                    {...register("budget")}
                  />
                  {errors.budget && (
                    <p className="text-xs text-destructive">{errors.budget.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="currency">Currency</Label>
                  <select
                    id="currency"
                    {...register("currency")}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="AED">AED</option>
                    <option value="SGD">SGD</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="accommodationType">Accommodation Preference</Label>
                  <select
                    id="accommodationType"
                    {...register("accommodationType")}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option>Budget hostel / guesthouse</option>
                    <option>Mid-range hotel</option>
                    <option>Boutique / heritage stay</option>
                    <option>Luxury resort</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="travelStyle">Travel Style</Label>
                  <select
                    id="travelStyle"
                    {...register("travelStyle")}
                    className="flex h-10 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option>Relaxed</option>
                    <option>Balanced</option>
                    <option>Fast-paced</option>
                    <option>Family-friendly</option>
                    <option>Solo Explorer</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Travel Preferences</Label>
                <div className="flex flex-wrap gap-2">
                  {PREFERENCE_OPTIONS.map((pref) => {
                    const active = selectedPrefs.includes(pref);
                    return (
                      <button
                        type="button"
                        key={pref}
                        onClick={() => togglePref(pref)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "bg-card text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        {pref}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="interests">Specific Interests (comma-separated)</Label>
                <Input
                  id="interests"
                  value={interestsText}
                  onChange={(e) => setInterestsText(e.target.value)}
                  placeholder="e.g. Street food, photography, sunrise treks"
                />
              </div>

              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Review & Continue
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
