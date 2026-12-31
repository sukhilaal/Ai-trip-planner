import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Compass, Loader2, Plus, Search, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Pagination, Trip } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export const MyTripsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["my-trips", page, search, sort],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "9",
        sort,
        ...(search.trim() ? { search: search.trim() } : {}),
      });
      const res = await api.get<{ trips: Trip[]; pagination: Pagination }>(
        `/trips?${params.toString()}`
      );
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (tripId: string) => {
      await api.delete(`/trips/${tripId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-trips"] });
    },
  });

  const handleDelete = (trip: Trip) => {
    if (window.confirm(`Delete your trip to ${trip.destination}?`)) {
      deleteMutation.mutate(trip.id);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
            My Trips
          </h1>
          <p className="mt-1 text-sm text-[#0E4D52]/70">
            Revisit your saved travel itineraries.
          </p>
        </div>
        <span className="btn-red-beam w-fit">
          <Link
            to="/plan"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#0E4D52] px-6 text-sm font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            Plan Another Trip
          </Link>
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-[#0E4D52]/50" />
          <Input
            placeholder="Search by destination or departure city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-11 rounded-full bg-white/85 pl-10"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
          className="h-11 rounded-full border border-input bg-white/85 px-4 text-sm font-medium text-[#0E4D52]"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-[#0E4D52]" />
        </div>
      ) : !data?.trips.length ? (
        <div className="glass-card-light flex flex-col items-center rounded-[2.25rem] py-16 text-center">
          <Compass className="mb-3 h-10 w-10 text-[#0E4D52]/50" />
          <p className="font-semibold text-[#0E4D52]">No trips found</p>
          <p className="mt-1 text-sm text-[#0E4D52]/65">
            {search ? "Try another search term." : "Start by planning your first trip."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.trips.map((trip) => (
              <div
                key={trip.id}
                className="glass-card-light overflow-hidden rounded-[2rem] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <Link to={`/trips/${trip.id}`} className="block">
                  <div className="h-44 overflow-hidden bg-[#0E4D52]/10">
                    {trip.tripData?.heroImageUrl ? (
                      <img
                        src={trip.tripData.heroImageUrl}
                        alt={trip.destination}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[#0E4D52] text-white">
                        <Compass className="h-10 w-10 opacity-80" />
                      </div>
                    )}
                  </div>
                </Link>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/trips/${trip.id}`} className="min-w-0">
                      <h3 className="truncate font-display text-3xl text-[#0E4D52] hover:text-[#F5A623]">
                        {trip.destination}
                      </h3>
                      <p className="text-xs text-[#0E4D52]/65">
                        From {trip.origin}
                      </p>
                    </Link>
                    <Badge variant={trip.status === "COMPLETED" ? "success" : "warning"}>
                      {trip.status}
                    </Badge>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-[#0E4D52]/70">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(trip.startDate)} • {trip.durationDays} days
                    </p>
                    <p className="font-bold text-[#0E4D52]">
                      Budget: {formatCurrency(trip.budget, trip.currency)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="btn-red-beam">
                      <Link
                        to={`/trips/${trip.id}`}
                        className="inline-flex h-9 items-center rounded-full bg-[#0E4D52] px-5 text-xs font-bold text-white"
                      >
                        Open Trip
                      </Link>
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="rounded-full text-destructive hover:bg-red-50"
                      onClick={() => handleDelete(trip)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-[#0E4D52]/70">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
