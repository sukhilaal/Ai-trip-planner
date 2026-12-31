import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { env } from "../config/env";
import { AppError } from "../middleware/error.middleware";

export const createGeminiModel = (temperature = 0.4): ChatGoogleGenerativeAI => {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      "GEMINI_API_KEY is not configured on the server. Please add your Gemini API key in server/.env.",
      503,
      "AI_NOT_CONFIGURED"
    );
  }

  return new ChatGoogleGenerativeAI({
    apiKey: env.GEMINI_API_KEY,
    model: env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    temperature,
    maxOutputTokens: 8192,
  });
};

export const extractJsonFromText = <T>(raw: string): T => {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const startIdx = cleaned.indexOf("{");
    const endIdx = cleaned.lastIndexOf("}");
    if (startIdx !== -1 && endIdx > startIdx) {
      return JSON.parse(cleaned.slice(startIdx, endIdx + 1)) as T;
    }
    throw new Error("Model did not return valid JSON");
  }
};

export const withTimeoutAndRetry = async <T>(
  fn: () => Promise<T>,
  options: { timeoutMs?: number; retries?: number; label: string }
): Promise<T> => {
  const timeoutMs = options.timeoutMs ?? 45_000;
  const retries = options.retries ?? 1;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const result = await Promise.race([
        fn(),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error(`${options.label} timed out after ${timeoutMs}ms`)),
            timeoutMs
          )
        ),
      ]);
      return result;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`${options.label} failed`);
};
