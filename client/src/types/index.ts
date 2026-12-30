export type Role = "USER" | "ADMIN";
export type TripStatus = "PENDING" | "GENERATING" | "COMPLETED" | "PARTIAL" | "FAILED";
export type TransactionType =
  | "CREDIT_PURCHASE"
  | "TRIP_GENERATION"
  | "TRIP_REFUND"
  | "BONUS";
export type TransactionStatus = "PENDING" | "SUCCESS" | "FAILED";

export interface User {
  id: string;
  firebaseUid?: string;
  email: string;
  name: string | null;
  photoURL: string | null;
  role: Role;
  coinBalance: number;
  createdAt: string;
  lastLoginAt?: string | null;
  _count?: { trips: number };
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

export interface TripData {
  input: {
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
  };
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

export interface AgentExecution {
  id: string;
  agentName: string;
  status: "SUCCESS" | "FAILED" | "SKIPPED";
  executionTimeMs: number;
  errorMessage?: string | null;
}

export interface Trip {
  id: string;
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  travelers: number;
  budget: number;
  currency: string;
  status: TripStatus;
  tripData: TripData | null;
  shareToken?: string | null;
  isPublic?: boolean;
  createdAt: string;
  agentExecutions?: AgentExecution[];
  user?: { id: string; name: string | null; email: string };
}

export interface CoinPackage {
  id: string;
  name: string;
  description: string | null;
  coins: number;
  priceInINR: number;
  badge: string | null;
  isPopular: boolean;
  isActive: boolean;
}

export interface WalletTransaction {
  id: string;
  type: TransactionType;
  coinAmount: number;
  balanceAfter: number;
  status: TransactionStatus;
  description: string | null;
  createdAt: string;
}

export interface TravelPackage {
  id: string;
  title: string;
  destination: string;
  description: string;
  duration: string;
  nights: number;
  price: number;
  currency: string;
  includedServices: string[];
  excludedServices: string[];
  contactNumber: string;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
