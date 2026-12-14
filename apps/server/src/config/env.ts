import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load from apps/server/.env if present, then fall back to repo root .env
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });

export type LLMProviderType = "mock" | "openai" | "ollama" | "huggingface";

export interface ServerConfig {
  port: number;
  websocketPath: string;
  nodeEnv: string;
  frontendUrl: string;
  llmProvider: LLMProviderType;
  llmApiKey: string;
  llmModel: string;
  llmBaseUrl: string;
  ollamaBaseUrl: string;
  huggingfaceModel: string;
  cognitiveThresholdModerate: number;
  cognitiveThresholdHigh: number;
  adaptationCooldownMs: number;
  aiGenerationTimeoutMs: number;
  aiCacheTtlMs: number;
}

function parseProvider(value: string | undefined): LLMProviderType {
  const normalized = (value ?? "mock").trim().toLowerCase();
  if (
    normalized === "openai" ||
    normalized === "ollama" ||
    normalized === "huggingface" ||
    normalized === "mock"
  ) {
    return normalized;
  }
  return "mock";
}

function parseNumber(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export const config: ServerConfig = {
  port: parseNumber(process.env.PORT, 5000),
  websocketPath: process.env.WEBSOCKET_PATH?.trim() || "/ws",
  nodeEnv: process.env.NODE_ENV?.trim() || "development",
  frontendUrl: process.env.FRONTEND_URL?.trim() || "http://localhost:3000",
  llmProvider: parseProvider(process.env.LLM_PROVIDER),
  llmApiKey: process.env.LLM_API_KEY?.trim() || "",
  llmModel: process.env.LLM_MODEL?.trim() || "gpt-4o-mini",
  llmBaseUrl: process.env.LLM_BASE_URL?.trim() || "",
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL?.trim() || "http://localhost:11434",
  huggingfaceModel:
    process.env.HUGGINGFACE_MODEL?.trim() || "mistralai/Mistral-7B-Instruct-v0.3",
  cognitiveThresholdModerate: parseNumber(process.env.COGNITIVE_THRESHOLD_MODERATE, 40),
  cognitiveThresholdHigh: parseNumber(process.env.COGNITIVE_THRESHOLD_HIGH, 70),
  adaptationCooldownMs: parseNumber(process.env.ADAPTATION_COOLDOWN_MS, 15000),
  aiGenerationTimeoutMs: parseNumber(process.env.AI_GENERATION_TIMEOUT_MS, 8000),
  aiCacheTtlMs: parseNumber(process.env.AI_CACHE_TTL_MS, 300000),
};
