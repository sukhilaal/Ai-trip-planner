import { Annotation } from "@langchain/langgraph";
import {
  AgentLogEntry,
  BudgetOutput,
  ImageItem,
  ItineraryDay,
  MapLocation,
  ResearchOutput,
  TripInput,
} from "./types";

export const TripPlannerState = Annotation.Root({
  input: Annotation<TripInput>,
  research: Annotation<ResearchOutput | null>({
    reducer: (_prev, next) => next,
    default: () => null,
  }),
  itinerary: Annotation<ItineraryDay[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  budget: Annotation<BudgetOutput | null>({
    reducer: (_prev, next) => next,
    default: () => null,
  }),
  mapLocations: Annotation<MapLocation[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  images: Annotation<ImageItem[]>({
    reducer: (_prev, next) => next,
    default: () => [],
  }),
  logs: Annotation<AgentLogEntry[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  warnings: Annotation<string[]>({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
});

export type TripPlannerStateType = typeof TripPlannerState.State;
