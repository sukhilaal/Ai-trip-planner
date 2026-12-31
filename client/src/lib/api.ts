import axios, { AxiosError } from "axios";

const envApiUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
const isLocalhostUrl = envApiUrl?.includes("localhost") || envApiUrl?.includes("127.0.0.1");
const baseURL =
  envApiUrl && !(import.meta.env.PROD && isLocalhostUrl)
    ? envApiUrl
    : import.meta.env.PROD
      ? "/api"
      : "http://localhost:3001/api";

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{
      error?: string;
      message?: string;
      details?: Array<{ field?: string; message?: string }>;
    }>;
    const data = axiosErr.response?.data;
    if (data?.details?.length) {
      return data.details
        .map((d) => (d.field ? `${d.field}: ${d.message}` : d.message))
        .filter(Boolean)
        .join(" | ");
    }
    if (data?.error) return data.error;
    if (data?.message) return data.message;
    if (axiosErr.message) return axiosErr.message;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}
