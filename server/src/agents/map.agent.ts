import { TripPlannerStateType } from "./state";
import { MapLocation } from "./types";

interface NominatimResult {
  lat: string;
  lon: string;
}

const geocodePlace = async (query: string): Promise<{ lat: number; lon: number } | null> => {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const response = await fetch(url, {
      headers: {
        "User-Agent": "TripAI-Planner/1.0 (educational-travel-app)",
      },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) return null;
    const data = (await response.json()) as NominatimResult[];
    if (!data.length) return null;
    const lat = Number(data[0].lat);
    const lon = Number(data[0].lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return { lat, lon };
  } catch {
    return null;
  }
};

export const mapAgentNode = async (
  state: TripPlannerStateType
): Promise<Partial<TripPlannerStateType>> => {
  const start = Date.now();
  const { input, itinerary } = state;

  if (!itinerary.length) {
    return {
      mapLocations: [],
      logs: [
        {
          agentName: "MapAgent",
          status: "SKIPPED",
          executionTimeMs: 0,
          errorMessage: "No itinerary locations to map",
        },
      ],
    };
  }

  try {
    const seen = new Set<string>();
    const candidates: Array<{
      name: string;
      day: number;
      category: string;
      description?: string;
      latitude?: number;
      longitude?: number;
    }> = [];

    for (const day of itinerary) {
      const activities = [...day.morning, ...day.afternoon, ...day.evening];
      for (const act of activities) {
        const key = act.location.trim().toLowerCase();
        if (!key || seen.has(key)) continue;
        seen.add(key);
        candidates.push({
          name: act.location,
          day: day.day,
          category: act.timeOfDay,
          description: act.title,
          latitude:
            act.latitude && Math.abs(act.latitude) > 0.001 && Math.abs(act.latitude) <= 90
              ? act.latitude
              : undefined,
          longitude:
            act.longitude && Math.abs(act.longitude) > 0.001 && Math.abs(act.longitude) <= 180
              ? act.longitude
              : undefined,
        });
        if (candidates.length >= 16) break;
      }
      if (candidates.length >= 16) break;
    }

    const locations: MapLocation[] = [];
    for (const item of candidates) {
      let lat: number | null = item.latitude ?? null;
      let lon: number | null = item.longitude ?? null;

      if (lat === null || lon === null) {
        const query = item.name.toLowerCase().includes(input.destination.toLowerCase())
          ? item.name
          : `${item.name}, ${input.destination}`;
        const geo = await geocodePlace(query);
        if (geo) {
          lat = geo.lat;
          lon = geo.lon;
        }
      }

      const googleMapsUrl =
        lat !== null && lon !== null
          ? `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${item.name} ${input.destination}`
            )}`;

      locations.push({
        name: item.name,
        day: item.day,
        category: item.category,
        latitude: lat,
        longitude: lon,
        googleMapsUrl,
        description: item.description,
      });
    }

    // Update itinerary activities with resolved coordinates
    const coordMap = new Map<string, { lat: number; lon: number }>();
    for (const loc of locations) {
      if (loc.latitude !== null && loc.longitude !== null) {
        coordMap.set(loc.name.trim().toLowerCase(), {
          lat: loc.latitude,
          lon: loc.longitude,
        });
      }
    }

    const updatedItinerary = itinerary.map((day) => ({
      ...day,
      morning: day.morning.map((a) => {
        const c = coordMap.get(a.location.trim().toLowerCase());
        return c ? { ...a, latitude: c.lat, longitude: c.lon } : a;
      }),
      afternoon: day.afternoon.map((a) => {
        const c = coordMap.get(a.location.trim().toLowerCase());
        return c ? { ...a, latitude: c.lat, longitude: c.lon } : a;
      }),
      evening: day.evening.map((a) => {
        const c = coordMap.get(a.location.trim().toLowerCase());
        return c ? { ...a, latitude: c.lat, longitude: c.lon } : a;
      }),
    }));

    return {
      itinerary: updatedItinerary,
      mapLocations: locations,
      logs: [
        {
          agentName: "MapAgent",
          status: "SUCCESS",
          executionTimeMs: Date.now() - start,
          metadata: {
            totalLocations: locations.length,
            geocodedCount: locations.filter((l) => l.latitude !== null).length,
          },
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Map agent failed";
    return {
      mapLocations: [],
      warnings: [`Map enrichment partially failed: ${message}`],
      logs: [
        {
          agentName: "MapAgent",
          status: "FAILED",
          executionTimeMs: Date.now() - start,
          errorMessage: message,
        },
      ],
    };
  }
};
