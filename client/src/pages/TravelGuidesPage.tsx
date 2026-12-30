import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Compass, Loader2, Search } from "lucide-react";
import { api } from "@/lib/api";
import { TravelPackage } from "@/types";
import { formatCurrency, getWhatsAppLink } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const TravelGuidesPage: React.FC = () => {
  const [search, setSearch] = useState("");

  const { data: packages = [], isLoading } = useQuery({
    queryKey: ["travel-packages", search],
    queryFn: async () => {
      const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
      const res = await api.get<{ packages: TravelPackage[] }>(`/packages${q}`);
      return res.data.packages;
    },
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold">Travel Guide Packages</h1>
          <p className="mt-1 text-muted-foreground">
            Curated guided tours with transparent inclusions and direct WhatsApp booking.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search destination or package..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !packages.length ? (
        <Card>
          <CardContent className="flex flex-col items-center py-14 text-center">
            <Compass className="mb-3 h-10 w-10 text-muted-foreground" />
            <p className="font-semibold">No travel guide packages found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <Card key={pkg.id} className="flex flex-col overflow-hidden transition hover:shadow-md">
              <div className="h-48 overflow-hidden bg-muted">
                {pkg.imageUrl ? (
                  <img
                    src={pkg.imageUrl}
                    alt={pkg.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-primary/10 text-primary">
                    <Compass className="h-10 w-10" />
                  </div>
                )}
              </div>
              <CardContent className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge variant="default">{pkg.destination}</Badge>
                  <span className="text-xs text-muted-foreground">{pkg.duration}</span>
                </div>
                <h3 className="text-lg font-bold">{pkg.title}</h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">
                  {pkg.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t pt-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Starting from</p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(pkg.price, pkg.currency)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/guides/${pkg.id}`}>Details</Link>
                    </Button>
                    <Button size="sm" variant="accent" asChild>
                      <a
                        href={getWhatsAppLink(
                          pkg.contactNumber,
                          `Hi! I'd like to inquire about "${pkg.title}" (${pkg.duration}).`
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
  );
};
