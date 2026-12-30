import { z } from "zod";
import { createGeminiModel, extractJsonFromText, withTimeoutAndRetry } from "./llm";
import { TripPlannerStateType } from "./state";
import { ItineraryDay } from "./types";

const activitySchema = z.object({
  timeOfDay: z.enum(["morning", "afternoon", "evening"]),
  title: z.string(),
  description: z.string(),
  duration: z.string(),
  estimatedCost: z.coerce.number().min(0).default(0),
  location: z.string(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
});

const itinerarySchema = z.object({
  days: z
    .array(
      z.object({
        day: z.coerce.number().int().min(1),
        date: z.string(),
        theme: z.string(),
        morning: z.array(activitySchema).default([]),
        afternoon: z.array(activitySchema).default([]),
        evening: z.array(activitySchema).default([]),
        dailyEstimatedCost: z.coerce.number().min(0).default(0),
      })
    )
    .min(1),
});

export const itineraryAgentNode = async (
  state: TripPlannerStateType
): Promise<Partial<TripPlannerStateType>> => {
  const start = Date.now();
  const { input, research } = state;

  try {
    const output = await withTimeoutAndRetry(
      async () => {
        const llm = createGeminiModel(0.45);
        const startDate = new Date(input.startDate);
        const datesList = Array.from({ length: input.durationDays }, (_, idx) => {
          const d = new Date(startDate);
          d.setDate(startDate.getDate() + idx);
          return `Day ${idx + 1}: ${d.toISOString().split("T")[0]}`;
        }).join(", ");

        const prompt = `You are a senior Travel Itinerary Agent.
Create a realistic, well-paced ${input.durationDays}-day itinerary for ${input.destination} departing from ${input.origin}.
Return STRICT JSON only (no markdown fences).

Dates: ${datesList}
Travelers: ${input.travelers}
Total Budget: ${input.budget} ${input.currency}
Preferences: ${input.preferences.join(", ") || "Balanced"}
Interests: ${input.interests.join(", ") || "Sightseeing, food, culture"}
Travel Style: ${input.travelStyle || "Standard"}
Accommodation: ${input.accommodationType || "Mid-range"}

Research Summary:
${research ? JSON.stringify(research).slice(0, 3500) : `Destination: ${input.destination}`}

Rules:
- Generate EXACTLY ${input.durationDays} days.
- Include realistic morning, afternoon, and evening activities (1-2 per slot).
- Keep travel distances logical within each day.
- estimatedCost should be a realistic estimate in ${input.currency} for all ${input.travelers} travelers combined (not exact live prices).
- Provide approximate latitude and longitude numbers only when well-known.

Return JSON with this exact shape:
{
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "theme": "Arrival & Local Highlights",
      "morning": [
        {
          "timeOfDay": "morning",
          "title": "Activity Title",
          "description": "What to do and why it fits",
          "duration": "2 hours",
          "estimatedCost": 500,
          "location": "Exact Place Name, ${input.destination}",
          "latitude": 0,
          "longitude": 0
        }
      ],
      "afternoon": [],
      "evening": [],
      "dailyEstimatedCost": 1500
    }
  ]
}`;

        const response = await llm.invoke(prompt);
        const text =
          typeof response.content === "string"
            ? response.content
            : JSON.stringify(response.content);
        const parsed = extractJsonFromText<{ days: ItineraryDay[] }>(text);
        const validated = itinerarySchema.parse(parsed);

        return validated.days.map((day) => {
          const allActivities = [...day.morning, ...day.afternoon, ...day.evening];
          const computedCost = allActivities.reduce(
            (sum, act) => sum + (Number.isFinite(act.estimatedCost) ? act.estimatedCost : 0),
            0
          );
          return {
            ...day,
            dailyEstimatedCost:
              day.dailyEstimatedCost > 0 ? day.dailyEstimatedCost : computedCost,
          };
        });
      },
      { label: "ItineraryAgent", timeoutMs: 60_000, retries: 1 }
    );

    return {
      itinerary: output,
      logs: [
        {
          agentName: "ItineraryAgent",
          status: "SUCCESS",
          executionTimeMs: Date.now() - start,
          metadata: { daysGenerated: output.length },
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Itinerary agent failed";
    return {
      itinerary: [],
      warnings: [`Itinerary agent encountered an issue: ${message}`],
      logs: [
        {
          agentName: "ItineraryAgent",
          status: "FAILED",
          executionTimeMs: Date.now() - start,
          errorMessage: message,
        },
      ],
    };
  }
};
