import React, { useEffect, useRef } from "react";
import L from "leaflet";
import { MapLocation } from "@/types";
import { ExternalLink, MapPin } from "lucide-react";

const DAY_COLORS = [
  "#0f766e",
  "#ea580c",
  "#2563eb",
  "#9333ea",
  "#db2777",
  "#16a34a",
  "#ca8a04",
];

interface TripMapProps {
  locations: MapLocation[];
  selectedDay?: number | "all";
}

export const TripMap: React.FC<TripMapProps> = ({
  locations,
  selectedDay = "all",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  const filtered =
    selectedDay === "all"
      ? locations
      : locations.filter((l) => l.day === selectedDay);

  const geocoded = filtered.filter(
    (l): l is MapLocation & { latitude: number; longitude: number } =>
      l.latitude !== null && l.longitude !== null
  );

  useEffect(() => {
    if (!containerRef.current || !geocoded.length) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      scrollWheelZoom: true,
    });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const bounds: L.LatLngTuple[] = [];

    geocoded.forEach((loc) => {
      const color = DAY_COLORS[(loc.day - 1) % DAY_COLORS.length];
      const icon = L.divIcon({
        className: "custom-day-marker",
        html: `<div style="background:${color};color:#fff;width:28px;height:28px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3)">D${loc.day}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([loc.latitude, loc.longitude], { icon }).addTo(map);
      marker.bindPopup(
        `<div style="min-width:180px">
          <div style="font-size:11px;font-weight:600;color:${color}">DAY ${loc.day} • ${loc.category.toUpperCase()}</div>
          <div style="font-weight:700;margin:2px 0">${loc.name}</div>
          ${loc.description ? `<div style="font-size:12px;color:#475569;margin-bottom:6px">${loc.description}</div>` : ""}
          <a href="${loc.googleMapsUrl}" target="_blank" rel="noopener noreferrer" style="font-size:12px;color:#0f766e;font-weight:600">Open in Google Maps →</a>
        </div>`
      );
      bounds.push([loc.latitude, loc.longitude]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [geocoded.map((g) => `${g.name}:${g.latitude}:${g.longitude}:${g.day}`).join("|")]);

  return (
    <div className="space-y-4">
      {geocoded.length > 0 ? (
        <div
          ref={containerRef}
          className="h-[420px] w-full overflow-hidden rounded-2xl border shadow-sm"
        />
      ) : (
        <div className="flex h-[240px] flex-col items-center justify-center rounded-2xl border bg-muted/40 p-6 text-center">
          <MapPin className="mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-medium">No coordinates available for these stops yet</p>
          <p className="text-sm text-muted-foreground">
            Use the Google Maps links below to navigate directly.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((loc, idx) => (
          <div
            key={`${loc.name}-${idx}`}
            className="flex items-start justify-between gap-3 rounded-xl border bg-card p-3.5 shadow-sm"
          >
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2">
                <span
                  className="inline-flex h-5 items-center rounded-full px-2 text-[11px] font-semibold text-white"
                  style={{
                    backgroundColor: DAY_COLORS[(loc.day - 1) % DAY_COLORS.length],
                  }}
                >
                  Day {loc.day}
                </span>
                <span className="text-xs capitalize text-muted-foreground">
                  {loc.category}
                </span>
              </div>
              <p className="truncate font-medium text-sm">{loc.name}</p>
              {loc.description && (
                <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                  {loc.description}
                </p>
              )}
            </div>
            <a
              href={loc.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 rounded-lg border p-2 text-primary transition hover:bg-primary/10"
              title="Open in Google Maps"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
