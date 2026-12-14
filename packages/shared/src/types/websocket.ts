import type { AdaptiveGenerationPayload } from "./adaptive-ui.js";
import type { FinancialApplicationData, FormSectionId } from "./form.js";
import type { CognitiveLoadMetrics, TelemetrySignal } from "./telemetry.js";

export type WebSocketEventName =
  | "telemetry:update"
  | "cognitive-load:update"
  | "ui:generation:start"
  | "ui:generation:complete"
  | "ui:generation:error"
  | "ui:adaptive:activate"
  | "ui:adaptive:reset";

export interface TelemetryUpdatePayload {
  sessionId: string;
  currentSection: FormSectionId;
  signals: TelemetrySignal[];
  /** Non-sensitive snapshot: which fields are filled and error flags (never raw PII) */
  filledFields: string[];
  errorFields: string[];
}

export interface UIAdaptiveActivatePayload {
  sessionId: string;
  currentSection: FormSectionId;
  reason: "auto-friction" | "manual-trigger" | "simulation";
  /** Redacted numeric/structural snapshot only; raw personal identifiers stay client-side */
  contextSummary: {
    completedSections: FormSectionId[];
    errorFields: string[];
    filledFieldCount: number;
    monthlyIncomePreview?: number;
    monthlyExpensesPreview?: number;
  };
  formSnapshot?: Partial<FinancialApplicationData>;
}

export interface UIAdaptiveResetPayload {
  sessionId: string;
  reason?: string;
}

export interface UIGenerationStartPayload {
  sessionId: string;
  targetSection: FormSectionId;
  cognitiveScore: number;
  startedAt: number;
}

export interface UIGenerationErrorPayload {
  sessionId: string;
  message: string;
  fallbackPayload?: AdaptiveGenerationPayload;
}

export type ClientToServerMessage =
  | { event: "telemetry:update"; payload: TelemetryUpdatePayload }
  | { event: "ui:adaptive:activate"; payload: UIAdaptiveActivatePayload }
  | { event: "ui:adaptive:reset"; payload: UIAdaptiveResetPayload };

export type ServerToClientMessage =
  | { event: "cognitive-load:update"; payload: CognitiveLoadMetrics }
  | { event: "ui:generation:start"; payload: UIGenerationStartPayload }
  | { event: "ui:generation:complete"; payload: AdaptiveGenerationPayload }
  | { event: "ui:generation:error"; payload: UIGenerationErrorPayload }
  | { event: "ui:adaptive:reset"; payload: { sessionId: string; resetAt: number } };
