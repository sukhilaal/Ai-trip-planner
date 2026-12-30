import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Calendar,
  Clock,
  Compass,
  Loader2,
  MapPin,
  Share2,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";
import { TravelPackage, Trip } from "@/types";
import { formatCurrency, formatDate, getWhatsAppLink } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TripMap } from "@/components/TripMap";

type TabId = "overview" | "itinerary" | "budget" | "map" | "guides";
const CHART_COLORS = ["#0f766e", "#ea580c", "#2563eb", "#9333ea", "#db2777", "#64748b"];

export const TripDetailsPage: React.FC<{ isSharedView?: boolean }> = ({
  isSharedView = false,
}) => {
  const { id, token } = useParams<{ id?: string; token?: string }>();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [mapDay, setMapDay] = useState<number | "all">("all");
  const [shareMsg, setShareMsg] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  const { data: trip, isLoading, error } = useQuery({
    queryKey: [isSharedView ? "shared-trip" : "trip", isSharedView ? token : id],
    queryFn: async () => {
      const endpoint = isSharedView
        ? `/trips/shared/${token}`
        : `/trips/${id}`;
      const res = await api.get<{ success: boolean; trip: Trip }>(endpoint);
      return res.data.trip;
    },
    enabled: Boolean(isSharedView ? token : id),
  });

  const { data: packages = [] } = useQuery({
    queryKey: ["destination-packages", trip?.destination],
    queryFn: async () => {
      const res = await api.get<{ packages: TravelPackage[] }>(
        `/packages?destination=${encodeURIComponent(trip!.destination)}`
      );
      return res.data.packages;
    },
    enabled: Boolean(trip?.destination),
  });

  const handleShareWhatsApp = async () => {
    if (!trip || isSharedView) return;
    setSharing(true);
    setShareMsg(null);
    try {
      const res = await api.post<{
        shareUrl: string;
        whatsappUrl: string;
      }>(`/trips/${trip.id}/share`, { isPublic: true });
      await navigator.clipboard?.writeText(res.data.shareUrl).catch(() => undefined);
      setShareMsg("Public link copied! Opening WhatsApp...");
      window.open(res.data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setShareMsg("Could not generate share link.");
    } finally {
      setSharing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">Trip not found</h2>
        <p className="mt-2 text-muted-foreground">
          This trip may have been deleted or sharing may be disabled.
        </p>
        <Button className="mt-5" asChild>
          <Link to="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  const tripData = trip.tripData;
  const budget = tripData?.budget;
  const research = tripData?.research;
  const itinerary = tripData?.itinerary ?? [];
  const activeDayData = itinerary.find((d) => d.day === selectedDay) ?? itinerary[0];

  const categoryChartData = budget
    ? Object.entries(budget.categories).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
      }))
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-900 to-slate-900 text-white shadow-lg">
        {tripData?.heroImageUrl && (
          <img
            src={tripData.heroImageUrl}
            alt={trip.destination}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        )}
        <div className="relative flex flex-col justify-between gap-6 p-6 sm:p-10 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge className="bg-white/20 text-white">
                {trip.origin} → {trip.destination}
              </Badge>
              <Badge
                variant={trip.status === "COMPLETED" ? "success" : "warning"}
              >
                {trip.status}
              </Badge>
              {isSharedView && (
                <Badge className="bg-amber-400 text-slate-900">Shared Plan</Badge>
              )}
            </div>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              {trip.durationDays}-Day {trip.destination} Trip
            </h1>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-teal-50/90">
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {trip.travelers} traveler(s)
              </span>
              <span className="flex items-center gap-1.5">
                <Wallet className="h-4 w-4" />
                Budget: {formatCurrency(trip.budget, trip.currency)}
              </span>
            </div>
          </div>

          {!isSharedView && (
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <Button variant="accent" onClick={handleShareWhatsApp} disabled={sharing}>
                <Share2 className="h-4 w-4" />
                Share on WhatsApp
              </Button>
              {shareMsg && <p className="text-xs text-teal-100">{shareMsg}</p>}
            </div>
          )}
        </div>
      </div>

      {/* Warnings */}
      {tripData?.warnings?.length ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" />
            Some optional agents returned warnings:
          </div>
          <ul className="mt-1 list-inside list-disc text-xs">
            {tripData.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b pb-2">
        {(
          [
            { id: "overview", label: "Overview" },
            { id: "itinerary", label: `Itinerary (${itinerary.length} Days)` },
            { id: "budget", label: "Budget" },
            { id: "map", label: "Map" },
            { id: "guides", label: `Travel Guides (${packages.length})` },
          ] as Array<{ id: TabId; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {budget && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Total Budget</p><p className="mt-1 text-xl font-bold">{formatCurrency(budget.totalUserBudget, trip.currency)}</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Estimated Expense</p><p className="mt-1 text-xl font-bold text-primary">{formatCurrency(budget.estimatedTotalExpense, trip.currency)}</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Remaining</p><p className={`mt-1 text-xl font-bold ${budget.isOverBudget ? "text-destructive" : "text-emerald-700"}`}>{formatCurrency(budget.remainingBudget, trip.currency)}</p></CardContent></Card>
              <Card><CardContent className="p-5"><p className="text-xs text-muted-foreground">Per Person</p><p className="mt-1 text-xl font-bold">{formatCurrency(budget.perPersonCost, trip.currency)}</p></CardContent></Card>
            </div>
          )}

          {research && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle>Destination Overview</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {research.overview}
                  </p>
                  {research.seasonalConsiderations && (
                    <div className="rounded-xl bg-muted/60 p-3.5 text-sm">
                      <p className="font-semibold">Seasonal Advice</p>
                      <p className="mt-1 text-muted-foreground">
                        {research.seasonalConsiderations}
                      </p>
                    </div>
                  )}
                  <p className="text-xs italic text-muted-foreground">
                    {research.disclaimer}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Top Attractions</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {research.topAttractions.map((attr, idx) => (
                    <div key={idx} className="rounded-xl border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm">{attr.name}</p>
                        <Badge variant="secondary">{attr.category}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {attr.description}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Food Recommendations</CardTitle></CardHeader>
                <CardContent className="space-y-2.5">
                  {research.foodRecommendations.map((f, idx) => (
                    <div key={idx} className="text-sm">
                      <span className="font-semibold">{f.dishOrPlace}: </span>
                      <span className="text-muted-foreground">{f.description}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Travel Tips</CardTitle></CardHeader>
                <CardContent>
                  <ul className="list-inside list-disc space-y-2 text-sm text-muted-foreground">
                    {research.travelTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}

          {tripData?.images?.length ? (
            <Card>
              <CardHeader><CardTitle>Destination Gallery</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                  {tripData.images.slice(0, 8).map((img, i) => (
                    <div key={i} className="overflow-hidden rounded-xl border">
                      <img src={img.url} alt={img.alt} className="h-36 w-full object-cover" />
                      {img.credit && (
                        <p className="truncate px-2 py-1 text-[10px] text-muted-foreground">
                          {img.credit}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : null}
        </div>
      )}

      {/* Itinerary Tab */}
      {activeTab === "itinerary" && (
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {itinerary.map((day) => (
              <button
                key={day.day}
                onClick={() => setSelectedDay(day.day)}
                className={`whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-medium transition ${
                  activeDayData?.day === day.day
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card hover:bg-muted"
                }`}
              >
                Day {day.day}
              </button>
            ))}
          </div>

          {activeDayData && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>
                      Day {activeDayData.day}: {activeDayData.theme}
                    </CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatDate(activeDayData.date)}
                    </p>
                  </div>
                  <Badge variant="default">
                    Est. {formatCurrency(activeDayData.dailyEstimatedCost, trip.currency)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {(["morning", "afternoon", "evening"] as const).map((slot) => {
                  const items = activeDayData[slot];
                  if (!items?.length) return null;
                  return (
                    <div key={slot}>
                      <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-primary">
                        {slot}
                      </h4>
                      <div className="space-y-3">
                        {items.map((act, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border bg-muted/30 p-4"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <h5 className="font-semibold">{act.title}</h5>
                              <Badge variant="secondary">
                                {formatCurrency(act.estimatedCost, trip.currency)}
                              </Badge>
                            </div>
                            <p className="mt-1.5 text-sm text-muted-foreground">
                              {act.description}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {act.duration}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" />
                                {act.location}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Budget Tab */}
      {activeTab === "budget" && (
        <div className="space-y-6">
          {!budget ? (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                Budget breakdown is unavailable for this trip.
              </CardContent>
            </Card>
          ) : (
            <>
              {budget.isOverBudget && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <strong>Over-Budget Warning:</strong> Estimated total expense exceeds
                    your budget by{" "}
                    {formatCurrency(Math.abs(budget.remainingBudget), trip.currency)}.
                  </div>
                </div>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Category-wise Breakdown</CardTitle></CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={95}
                          label
                        >
                          {categoryChartData.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill={CHART_COLORS[idx % CHART_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: number) => formatCurrency(val, trip.currency)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader><CardTitle>Daily Expense Estimate</CardTitle></CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={budget.dailyBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" tickFormatter={(d) => `Day ${d}`} />
                        <YAxis />
                        <Tooltip formatter={(val: number) => formatCurrency(val, trip.currency)} />
                        <Bar dataKey="amount" fill="#0f766e" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {budget.savingTips?.length > 0 && (
                <Card>
                  <CardHeader><CardTitle>Money-Saving Tips</CardTitle></CardHeader>
                  <CardContent>
                    <ul className="list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
                      {budget.savingTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                    <p className="mt-3 text-xs italic text-muted-foreground">{budget.note}</p>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      )}

      {/* Map Tab */}
      {activeTab === "map" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={mapDay === "all" ? "default" : "outline"}
              onClick={() => setMapDay("all")}
            >
              All Days
            </Button>
            {itinerary.map((d) => (
              <Button
                key={d.day}
                size="sm"
                variant={mapDay === d.day ? "default" : "outline"}
                onClick={() => setMapDay(d.day)}
              >
                Day {d.day}
              </Button>
            ))}
          </div>
          <TripMap locations={tripData?.mapLocations ?? []} selectedDay={mapDay} />
        </div>
      )}

      {/* Travel Guides Tab */}
      {activeTab === "guides" && (
        <div>
          {packages.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Compass className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                <p className="font-medium">No curated packages for {trip.destination} yet.</p>
                <Button variant="outline" className="mt-4" asChild>
                  <Link to="/guides">Browse all travel guides</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <Card key={pkg.id} className="overflow-hidden">
                  {pkg.imageUrl && (
                    <img
                      src={pkg.imageUrl}
                      alt={pkg.title}
                      className="h-44 w-full object-cover"
                    />
                  )}
                  <CardContent className="p-5">
                    <h3 className="font-bold">{pkg.title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {pkg.duration}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {pkg.description}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-bold text-primary">
                        {formatCurrency(pkg.price, pkg.currency)}
                      </span>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <Link to={`/guides/${pkg.id}`}>Details</Link>
                        </Button>
                        <Button size="sm" variant="accent" asChild>
                          <a
                            href={getWhatsAppLink(
                              pkg.contactNumber,
                              `Hi! I'm interested in the "${pkg.title}" travel package.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            WhatsApp
                          </a>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
