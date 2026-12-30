import { END, START, StateGraph } from "@langchain/langgraph";
import { env } from "../config/env";
import { TripPlannerState } from "./state";
import { researchAgentNode } from "./research.agent";
import { itineraryAgentNode } from "./itinerary.agent";
import { budgetAgentNode } from "./budget.agent";
import { mapAgentNode } from "./map.agent";
import { imageAgentNode } from "./image.agent";
import { AgentLogEntry, FinalTripData, TripInput } from "./types";

const buildTripPlannerGraph = () => {
  const workflow = new StateGraph(TripPlannerState)
    .addNode("researchAgent", researchAgentNode)
    .addNode("itineraryAgent", itineraryAgentNode)
    .addNode("budgetAgent", budgetAgentNode)
    .addNode("mapAgent", mapAgentNode)
    .addNode("imageAgent", imageAgentNode)
    .addEdge(START, "researchAgent")
    .addEdge("researchAgent", "itineraryAgent")
    .addEdge("itineraryAgent", "budgetAgent")
    .addEdge("budgetAgent", "mapAgent")
    .addEdge("mapAgent", "imageAgent")
    .addEdge("imageAgent", END);

  return workflow.compile();
};

const compiledGraph = buildTripPlannerGraph();

export interface TripGenerationResult {
  tripData: FinalTripData;
  logs: AgentLogEntry[];
  status: "COMPLETED" | "PARTIAL" | "FAILED";
  errorMessage?: string;
}

export const runTripPlannerWorkflow = async (
  input: TripInput
): Promise<TripGenerationResult> => {
  const finalState = await compiledGraph.invoke({
    input,
    research: null,
    itinerary: [],
    budget: null,
    mapLocations: [],
    images: [],
    logs: [],
    warnings: [],
  });

  const hasCoreResults = finalState.itinerary.length > 0;
  const failedAgents = finalState.logs.filter((l) => l.status === "FAILED");

  if (!hasCoreResults) {
    const reason =
      failedAgents.map((f) => `${f.agentName}: ${f.errorMessage}`).join("; ") ||
      "Unable to generate itinerary";
    return {
      status: "FAILED",
      errorMessage: reason,
      logs: finalState.logs,
      tripData: {
        input,
        research: finalState.research,
        itinerary: [],
        budget: finalState.budget,
        mapLocations: finalState.mapLocations,
        images: finalState.images,
        heroImageUrl: finalState.images[0]?.url ?? null,
        warnings: finalState.warnings,
        isPartial: false,
        generatedAt: new Date().toISOString(),
        modelUsed: env.GEMINI_MODEL,
      },
    };
  }

  const isPartial =
    failedAgents.length > 0 || !finalState.budget || !finalState.research;

  return {
    status: isPartial ? "PARTIAL" : "COMPLETED",
    logs: finalState.logs,
    tripData: {
      input,
      research: finalState.research,
      itinerary: finalState.itinerary,
      budget: finalState.budget,
      mapLocations: finalState.mapLocations,
      images: finalState.images,
      heroImageUrl: finalState.images[0]?.url ?? null,
      warnings: finalState.warnings,
      isPartial,
      generatedAt: new Date().toISOString(),
      modelUsed: env.GEMINI_MODEL,
    },
  };
};
