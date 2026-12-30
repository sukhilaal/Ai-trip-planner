import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar, Compass, Loader2, Plus, Search, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Pagination, Trip } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">My Trips</h1>
          <p className="mt-1 text-muted-foreground">
            Revisit your saved AI-generated travel itineraries.
          </p>
        </div>
        <Button asChild>
          <Link to="/plan">
            <Plus className="h-4 w-4" />
            Plan Another Trip
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by destination or departure city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
          className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !data?.trips.length ? (
        <Card>
          <CardContent className="flex flex-col items-center py-14 text-center">
            <Compass className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="font-semibold">No trips found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {search ? "Try another search term." : "Start by planning your first trip."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.trips.map((trip) => (
              <Card key={trip.id} className="overflow-hidden transition hover:shadow-md">
                <Link to={`/trips/${trip.id}`} className="block">
                  <div className="h-44 overflow-hidden bg-muted">
                    {trip.tripData?.heroImageUrl ? (
                      <img
                        src={trip.tripData.heroImageUrl}
                        alt={trip.destination}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-teal-700 to-teal-900 text-white">
                        <Compass className="h-10 w-10 opacity-80" />
                      </div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/trips/${trip.id}`} className="min-w-0">
                      <h3 className="truncate text-lg font-bold hover:text-primary">
                        {trip.destination}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        From {trip.origin}
                      </p>
                    </Link>
                    <Badge variant={trip.status === "COMPLETED" ? "success" : "warning"}>
                      {trip.status}
                    </Badge>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(trip.startDate)} • {trip.durationDays} days
                    </p>
                    <p className="font-semibold text-foreground">
                      Budget: {formatCurrency(trip.budget, trip.currency)}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <Button size="sm" asChild>
                      <Link to={`/trips/${trip.id}`}>Open Trip</Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive hover:bg-red-50"
                      onClick={() => handleDelete(trip)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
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
