import React from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Loader2, MessageCircle, X } from "lucide-react";
import { api } from "@/lib/api";
import { TravelPackage } from "@/types";
import { formatCurrency, getWhatsAppLink } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const PackageDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { data: pkg, isLoading } = useQuery({
    queryKey: ["travel-package", id],
    queryFn: async () => {
      const res = await api.get<{ package: TravelPackage }>(`/packages/${id}`);
      return res.data.package;
    },
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold">Package not found</h2>
        <Button className="mt-4" asChild>
          <Link to="/guides">Back to Travel Guides</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/guides">
          <ArrowLeft className="h-4 w-4" />
          Back to Guides
        </Link>
      </Button>

      <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        {pkg.imageUrl && (
          <img src={pkg.imageUrl} alt={pkg.title} className="h-72 w-full object-cover" />
        )}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Badge>{pkg.destination}</Badge>
                <Badge variant="secondary">{pkg.duration}</Badge>
              </div>
              <h1 className="text-3xl font-bold">{pkg.title}</h1>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-muted-foreground">Package Price</p>
              <p className="font-display text-3xl font-extrabold text-primary">
                {formatCurrency(pkg.price, pkg.currency)}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {pkg.description}
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="text-base">Included Services</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {pkg.includedServices.length ? (
                  pkg.includedServices.map((item, i) => (
                    <p key={i} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </p>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">Contact guide for details.</p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-base">Excluded Services</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {pkg.excludedServices.length ? (
                  pkg.excludedServices.map((item, i) => (
                    <p key={i} className="flex items-start gap-2 text-sm">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                      <span>{item}</span>
                    </p>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">None listed.</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button size="lg" variant="accent" asChild>
              <a
                href={getWhatsAppLink(
                  pkg.contactNumber,
                  `Hi! I would like to book or ask about "${pkg.title}" (${pkg.duration}) priced at ${formatCurrency(pkg.price, pkg.currency)}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-5 w-5" />
                Contact Guide on WhatsApp
              </a>
            </Button>
            <span className="text-sm text-muted-foreground">
              Guide Phone: {pkg.contactNumber}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
