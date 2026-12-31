import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Compass, Loader2, Search } from "lucide-react";
import { api } from "@/lib/api";
import { TravelPackage } from "@/types";
import { formatCurrency, getWhatsAppLink } from "@/lib/utils";
import { Input } from "@/components/ui/input";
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
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-4xl text-[#0E4D52] sm:text-5xl">
            Travel Guide Packages
          </h1>
          <p className="mt-1 text-sm text-[#0E4D52]/70">
            Curated guided tours with direct WhatsApp contact.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-[#0E4D52]/50" />
          <Input
            placeholder="Search destination or package..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 rounded-full bg-white/85 pl-10"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-14">
          <Loader2 className="h-8 w-8 animate-spin text-[#0E4D52]" />
        </div>
      ) : !packages.length ? (
        <div className="glass-card-light flex flex-col items-center rounded-[2.25rem] py-16 text-center">
          <Compass className="mb-3 h-10 w-10 text-[#0E4D52]/50" />
          <p className="font-semibold text-[#0E4D52]">No travel guide packages found</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="glass-card-light flex flex-col overflow-hidden rounded-[2rem] transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="h-48 overflow-hidden bg-[#0E4D52]/10">
                {pkg.imageUrl ? (
                  <img
                    src={pkg.imageUrl}
                    alt={pkg.title}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[#0E4D52]/10 text-[#0E4D52]">
                    <Compass className="h-10 w-10" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge className="bg-[#0E4D52] text-white font-display text-sm tracking-wide">
                    {pkg.destination}
                  </Badge>
                  <span className="text-xs font-medium text-[#0E4D52]/70">
                    {pkg.duration}
                  </span>
                </div>
                <h3 className="font-sans text-lg font-bold text-[#0E4D52]">
                  {pkg.title}
                </h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-[#0E4D52]/70">
                  {pkg.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-[#0E4D52]/10 pt-4">
                  <div>
                    <p className="text-xs text-[#0E4D52]/60">Starting from</p>
                    <p className="text-lg font-extrabold text-[#0E4D52]">
                      {formatCurrency(pkg.price, pkg.currency)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/guides/${pkg.id}`}
                      className="inline-flex h-9 items-center rounded-full border border-[#0E4D52]/20 bg-white px-4 text-xs font-bold text-[#0E4D52] transition hover:bg-[#0E4D52]/5"
                    >
                      Details
                    </Link>
                    <span className="btn-red-beam">
                      <a
                        href={getWhatsAppLink(
                          pkg.contactNumber,
                          `Hi! I'd like to inquire about "${pkg.title}" (${pkg.duration}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center rounded-full bg-[#0E4D52] px-4 text-xs font-bold text-white"
                      >
                        WhatsApp
                      </a>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
