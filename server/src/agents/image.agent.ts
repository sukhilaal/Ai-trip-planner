import { env } from "../config/env";
import { TripPlannerStateType } from "./state";
import { ImageItem } from "./types";

interface UnsplashPhoto {
  urls?: { regular?: string; small?: string };
  alt_description?: string | null;
  user?: { name?: string };
}

interface PexelsPhoto {
  src?: { large?: string; medium?: string };
  alt?: string;
  photographer?: string;
}

const fetchFromUnsplash = async (destination: string): Promise<ImageItem[]> => {
  if (!env.UNSPLASH_ACCESS_KEY) return [];
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(
    `${destination} travel landmark`
  )}&per_page=8&orientation=landscape`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${env.UNSPLASH_ACCESS_KEY}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Unsplash API responded with ${response.status}`);
  }
  const data = (await response.json()) as { results?: UnsplashPhoto[] };
  return (data.results ?? [])
    .filter((photo) => Boolean(photo.urls?.regular))
    .map((photo, idx) => ({
      url: photo.urls!.regular!,
      alt: photo.alt_description || `${destination} travel photo ${idx + 1}`,
      credit: photo.user?.name ? `Photo by ${photo.user.name} on Unsplash` : "Unsplash",
      source: "unsplash",
      category: idx === 0 ? "hero" : "gallery",
    }));
};

const fetchFromPexels = async (destination: string): Promise<ImageItem[]> => {
  if (!env.PEXELS_API_KEY) return [];
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(
    `${destination} travel`
  )}&per_page=8&orientation=landscape`;

  const response = await fetch(url, {
    headers: {
      Authorization: env.PEXELS_API_KEY,
    },
  });
  if (!response.ok) {
    throw new Error(`Pexels API responded with ${response.status}`);
  }
  const data = (await response.json()) as { photos?: PexelsPhoto[] };
  return (data.photos ?? [])
    .filter((photo) => Boolean(photo.src?.large))
    .map((photo, idx) => ({
      url: photo.src!.large!,
      alt: photo.alt || `${destination} travel photo ${idx + 1}`,
      credit: photo.photographer ? `Photo by ${photo.photographer} on Pexels` : "Pexels",
      source: "pexels",
      category: idx === 0 ? "hero" : "gallery",
    }));
};

export const imageAgentNode = async (
  state: TripPlannerStateType
): Promise<Partial<TripPlannerStateType>> => {
  const start = Date.now();
  const { input } = state;

  if (!env.UNSPLASH_ACCESS_KEY && !env.PEXELS_API_KEY) {
    return {
      images: [],
      warnings: [
        "Image search provider is not configured (set UNSPLASH_ACCESS_KEY or PEXELS_API_KEY to enable real destination imagery).",
      ],
      logs: [
        {
          agentName: "ImageAgent",
          status: "SKIPPED",
          executionTimeMs: Date.now() - start,
          errorMessage: "No image provider API key configured",
        },
      ],
    };
  }

  try {
    let images: ImageItem[] = [];
    if (env.UNSPLASH_ACCESS_KEY) {
      images = await fetchFromUnsplash(input.destination);
    }
    if (!images.length && env.PEXELS_API_KEY) {
      images = await fetchFromPexels(input.destination);
    }

    return {
      images,
      logs: [
        {
          agentName: "ImageAgent",
          status: "SUCCESS",
          executionTimeMs: Date.now() - start,
          metadata: { imageCount: images.length },
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image agent failed";
    return {
      images: [],
      warnings: [`Destination imagery could not be retrieved: ${message}`],
      logs: [
        {
          agentName: "ImageAgent",
          status: "FAILED",
          executionTimeMs: Date.now() - start,
          errorMessage: message,
        },
      ],
    };
  }
};
