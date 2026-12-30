export interface TripInput {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  travelers: number;
  budget: number;
  currency: string;
  preferences: string[];
  interests: string[];
  accommodationType?: string;
  travelStyle?: string;
}

export interface ResearchOutput {
  overview: string;
  topAttractions: Array<{
    name: string;
    description: string;
    category: string;
    recommendedTime?: string;
  }>;
  localExperiences: string[];
  foodRecommendations: Array<{
    dishOrPlace: string;
    description: string;
  }>;
  travelTips: string[];
  seasonalConsiderations: string;
  importantLocations: string[];
  disclaimer: string;
}

export interface ActivityItem {
  timeOfDay: "morning" | "afternoon" | "evening";
  title: string;
  description: string;
  duration: string;
  estimatedCost: number;
  location: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  theme: string;
  morning: ActivityItem[];
  afternoon: ActivityItem[];
  evening: ActivityItem[];
  dailyEstimatedCost: number;
}

export interface BudgetOutput {
  totalUserBudget: number;
  estimatedTotalExpense: number;
  remainingBudget: number;
  perPersonCost: number;
  isOverBudget: boolean;
  categories: {
    transportation: number;
    accommodation: number;
    food: number;
    activities: number;
    shopping: number;
    miscellaneous: number;
  };
  dailyBreakdown: Array<{
    day: number;
    date: string;
    amount: number;
  }>;
  alerts: string[];
  savingTips: string[];
  note: string;
}

export interface MapLocation {
  name: string;
  day: number;
  category: string;
  latitude: number | null;
  longitude: number | null;
  googleMapsUrl: string;
  description?: string;
}

export interface ImageItem {
  url: string;
  alt: string;
  credit?: string;
  source: string;
  category: "hero" | "gallery" | "activity";
}

export interface AgentLogEntry {
  agentName: string;
  status: "SUCCESS" | "FAILED" | "SKIPPED";
  executionTimeMs: number;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
}

export interface FinalTripData {
  input: TripInput;
  research: ResearchOutput | null;
  itinerary: ItineraryDay[];
  budget: BudgetOutput | null;
  mapLocations: MapLocation[];
  images: ImageItem[];
  heroImageUrl: string | null;
  warnings: string[];
  isPartial: boolean;
  generatedAt: string;
  modelUsed: string;
}
