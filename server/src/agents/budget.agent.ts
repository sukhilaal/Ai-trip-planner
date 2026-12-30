import { z } from "zod";
import { createGeminiModel, extractJsonFromText, withTimeoutAndRetry } from "./llm";
import { TripPlannerStateType } from "./state";
import { BudgetOutput } from "./types";

const budgetSchema = z.object({
  totalUserBudget: z.coerce.number().min(0),
  estimatedTotalExpense: z.coerce.number().min(0),
  remainingBudget: z.coerce.number(),
  perPersonCost: z.coerce.number().min(0),
  isOverBudget: z.boolean(),
  categories: z.object({
    transportation: z.coerce.number().min(0),
    accommodation: z.coerce.number().min(0),
    food: z.coerce.number().min(0),
    activities: z.coerce.number().min(0),
    shopping: z.coerce.number().min(0),
    miscellaneous: z.coerce.number().min(0),
  }),
  dailyBreakdown: z.array(
    z.object({
      day: z.coerce.number().int().min(1),
      date: z.string(),
      amount: z.coerce.number().min(0),
    })
  ),
  alerts: z.array(z.string()).default([]),
  savingTips: z.array(z.string()).default([]),
  note: z
    .string()
    .default(
      "All expenses are estimated planning figures, not verified live booking prices."
    ),
});

export const budgetAgentNode = async (
  state: TripPlannerStateType
): Promise<Partial<TripPlannerStateType>> => {
  const start = Date.now();
  const { input, itinerary } = state;

  if (!itinerary.length) {
    return {
      budget: null,
      logs: [
        {
          agentName: "BudgetAgent",
          status: "SKIPPED",
          executionTimeMs: 0,
          errorMessage: "No itinerary available to analyze",
        },
      ],
    };
  }

  try {
    const output = await withTimeoutAndRetry(
      async () => {
        const llm = createGeminiModel(0.2);
        const prompt = `You are a Travel Budget Analyst Agent.
Analyze this trip itinerary and produce a realistic estimated expense breakdown in ${input.currency}.
Return STRICT JSON only (no markdown fences).

Trip Context:
- Origin: ${input.origin}
- Destination: ${input.destination}
- Duration: ${input.durationDays} days (${Math.max(1, input.durationDays - 1)} nights)
- Travelers: ${input.travelers}
- User Total Budget: ${input.budget} ${input.currency}
- Accommodation preference: ${input.accommodationType || "Mid-range"}
- Travel Style: ${input.travelStyle || "Standard"}

Itinerary summary:
${JSON.stringify(
  itinerary.map((d) => ({
    day: d.day,
    date: d.date,
    theme: d.theme,
    activityCostSum: d.dailyEstimatedCost,
  }))
)}

Rules:
- Ensure categories sum up to estimatedTotalExpense.
- Calculate remainingBudget = totalUserBudget - estimatedTotalExpense.
- Calculate perPersonCost = estimatedTotalExpense / ${input.travelers}.
- Set isOverBudget = estimatedTotalExpense > totalUserBudget.
- Add clear alerts if over budget or close to budget (>90%).
- Clearly state these are estimates, not exact booking prices.

Return JSON with this exact shape:
{
  "totalUserBudget": ${input.budget},
  "estimatedTotalExpense": 0,
  "remainingBudget": 0,
  "perPersonCost": 0,
  "isOverBudget": false,
  "categories": {
    "transportation": 0,
    "accommodation": 0,
    "food": 0,
    "activities": 0,
    "shopping": 0,
    "miscellaneous": 0
  },
  "dailyBreakdown": [
    { "day": 1, "date": "YYYY-MM-DD", "amount": 0 }
  ],
  "alerts": [],
  "savingTips": ["tip 1", "tip 2"],
  "note": "All expenses are estimated planning figures, not verified live booking prices."
}`;

        const response = await llm.invoke(prompt);
        const text =
          typeof response.content === "string"
            ? response.content
            : JSON.stringify(response.content);
        const parsed = extractJsonFromText<BudgetOutput>(text);
        const validated = budgetSchema.parse(parsed);

        const categorySum = Object.values(validated.categories).reduce(
          (sum, val) => sum + val,
          0
        );
        const totalExpense = Math.round(categorySum || validated.estimatedTotalExpense);
        const remaining = Math.round(input.budget - totalExpense);
        const perPerson = Math.round(totalExpense / Math.max(1, input.travelers));

        return {
          ...validated,
          totalUserBudget: input.budget,
          estimatedTotalExpense: totalExpense,
          remainingBudget: remaining,
          perPersonCost: perPerson,
          isOverBudget: totalExpense > input.budget,
        };
      },
      { label: "BudgetAgent", timeoutMs: 35_000, retries: 1 }
    );

    return {
      budget: output,
      logs: [
        {
          agentName: "BudgetAgent",
          status: "SUCCESS",
          executionTimeMs: Date.now() - start,
          metadata: {
            estimatedTotalExpense: output.estimatedTotalExpense,
            isOverBudget: output.isOverBudget,
          },
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Budget agent failed";
    return {
      budget: null,
      warnings: [`Budget analysis could not be completed: ${message}`],
      logs: [
        {
          agentName: "BudgetAgent",
          status: "FAILED",
          executionTimeMs: Date.now() - start,
          errorMessage: message,
        },
      ],
    };
  }
};
