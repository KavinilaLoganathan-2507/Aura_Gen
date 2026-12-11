import type {
  ASTValidationReport,
  AdaptiveGenerationPayload,
  CognitiveLoadLevel,
  CognitiveLoadMetrics,
  FormSectionId,
  UIAdaptiveActivatePayload,
} from "@auragen/shared";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export async function fetchServerHealth(): Promise<{
  ok: boolean;
  llmProvider: string;
  websocketPath: string;
  approvedComponents: string[];
}> {
  const res = await fetch(`${API_BASE}/api/health`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Health check failed (${res.status})`);
  }
  return res.json();
}

export async function simulateCognitiveLoadApi(
  sessionId: string,
  level: CognitiveLoadLevel,
  section: FormSectionId,
): Promise<{ ok: boolean; metrics: CognitiveLoadMetrics }> {
  const res = await fetch(`${API_BASE}/api/telemetry/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, level, section }),
  });
  if (!res.ok) {
    throw new Error(`Simulation request failed (${res.status})`);
  }
  return res.json();
}

export async function generateAdaptiveUiApi(
  payload: UIAdaptiveActivatePayload,
  options?: { simulateFailure?: boolean; bypassCache?: boolean },
): Promise<{ ok: boolean; generation: AdaptiveGenerationPayload }> {
  const params = new URLSearchParams();
  if (options?.simulateFailure) params.set("simulateFailure", "true");
  if (options?.bypassCache) params.set("bypassCache", "true");
  const qs = params.toString() ? `?${params.toString()}` : "";

  const res = await fetch(`${API_BASE}/api/adaptive/generate${qs}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Adaptive UI generation failed (${res.status})`);
  }
  return res.json();
}

export async function resetTelemetrySessionApi(
  sessionId: string,
): Promise<{ ok: boolean; metrics: CognitiveLoadMetrics }> {
  const res = await fetch(`${API_BASE}/api/telemetry/${encodeURIComponent(sessionId)}/reset`, {
    method: "POST",
  });
  if (!res.ok) {
    throw new Error(`Reset request failed (${res.status})`);
  }
  return res.json();
}

export async function validateAstCodeApi(code: string): Promise<{
  ok: boolean;
  report: ASTValidationReport;
  sanitizedCode: string | null;
}> {
  const res = await fetch(`${API_BASE}/api/ast/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  return res.json();
}
