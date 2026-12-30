import { z } from "zod";
import { createGeminiModel, extractJsonFromText, withTimeoutAndRetry } from "./llm";
import { TripPlannerStateType } from "./state";
import { ResearchOutput } from "./types";

const researchSchema = z.object({
  overview: z.string(),
  topAttractions: z
    .array(
      z.object({
        name: z.string(),
        description: z.string(),
        category: z.string(),
        recommendedTime: z.string().optional(),
      })
    )
    .min(1),
  localExperiences: z.array(z.string()).default([]),
  foodRecommendations: z
    .array(
      z.object({
        dishOrPlace: z.string(),
        description: z.string(),
      })
    )
    .default([]),
  travelTips: z.array(z.string()).default([]),
  seasonalConsiderations: z.string().default(""),
  importantLocations: z.array(z.string()).default([]),
  disclaimer: z
    .string()
    .default(
      "Recommendations are AI-generated estimates. Verify live opening hours, ticket prices, and availability before traveling."
    ),
});

export const researchAgentNode = async (
  state: TripPlannerStateType
): Promise<Partial<TripPlannerStateType>> => {
  const start = Date.now();
  const { input } = state;

  try {
    const output = await withTimeoutAndRetry(
      async () => {
        const llm = createGeminiModel(0.4);
        const prompt = `You are a senior travel Research Agent.
Research the destination below and return STRICT JSON only (no markdown fences, no commentary).

Trip Context:
- Origin: ${input.origin}
- Destination: ${input.destination}
- Dates: ${input.startDate} to ${input.endDate} (${input.durationDays} days)
- Travelers: ${input.travelers}
- Budget: ${input.budget} ${input.currency}
- Preferences: ${input.preferences.join(", ") || "Balanced sightseeing"}
- Interests: ${input.interests.join(", ") || "Culture, food, landmarks"}
- Travel Style: ${input.travelStyle || "Standard"}
- Accommodation: ${input.accommodationType || "Mid-range"}

Rules:
- Do NOT invent live opening hours, live ticket prices, or real-time availability.
- Provide practical, authentic, culturally accurate destination insights.

Return JSON with this exact shape:
{
  "overview": "2-3 sentence engaging destination overview",
  "topAttractions": [
    { "name": "Attraction Name", "description": "Why visit", "category": "Landmark/Nature/Museum/Market", "recommendedTime": "Morning/Afternoon/Evening" }
  ],
  "localExperiences": ["experience 1", "experience 2", "experience 3"],
  "foodRecommendations": [
    { "dishOrPlace": "Local dish or food district", "description": "Short description" }
  ],
  "travelTips": ["tip 1", "tip 2", "tip 3", "tip 4"],
  "seasonalConsiderations": "Weather & seasonal advice for the given dates",
  "importantLocations": ["landmark or neighborhood 1", "landmark 2", "..."],
  "disclaimer": "Recommendations are AI-generated estimates. Verify live opening hours, ticket prices, and availability before traveling."
}`;

        const response = await llm.invoke(prompt);
        const text =
          typeof response.content === "string"
            ? response.content
            : JSON.stringify(response.content);
        const parsed = extractJsonFromText<ResearchOutput>(text);
        return researchSchema.parse(parsed);
      },
      { label: "ResearchAgent", timeoutMs: 45_000, retries: 1 }
    );

    return {
      research: output,
      logs: [
        {
          agentName: "ResearchAgent",
          status: "SUCCESS",
          executionTimeMs: Date.now() - start,
          metadata: { attractionsCount: output.topAttractions.length },
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Research agent failed";
    return {
      research: null,
      warnings: [`Research agent encountered an issue: ${message}`],
      logs: [
        {
          agentName: "ResearchAgent",
          status: "FAILED",
          executionTimeMs: Date.now() - start,
          errorMessage: message,
        },
      ],
    };
  }
};
