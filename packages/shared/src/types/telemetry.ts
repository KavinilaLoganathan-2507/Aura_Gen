import type { FormSectionId } from "./form.js";

export type TelemetryEventType =
  | "mouse_move"
  | "hesitation"
  | "click"
  | "rage_click"
  | "validation_error"
  | "field_focus"
  | "field_blur"
  | "section_switch"
  | "repeated_attempt";

export interface TelemetrySignal {
  id: string;
  type: TelemetryEventType;
  section: FormSectionId;
  fieldName?: string;
  timestamp: number;
  durationMs?: number;
  velocity?: number;
  clickCount?: number;
  errorCount?: number;
  detail?: string;
}

export type CognitiveLoadLevel = "low" | "moderate" | "high";

export type AdaptiveStatus =
  | "idle"
  | "monitoring"
  | "generating"
  | "active"
  | "error"
  | "fallback";

export interface FrictionBreakdown {
  rageClicks: number;
  validationErrors: number;
  hesitationMs: number;
  repeatedAttempts: number;
  backAndForthSwitches: number;
  highVelocityBursts: number;
  longFieldDwellCount: number;
}

export interface CognitiveLoadMetrics {
  sessionId: string;
  score: number;
  level: CognitiveLoadLevel;
  difficultSection: FormSectionId | null;
  difficultField: string | null;
  eventCount: number;
  breakdown: FrictionBreakdown;
  recentSignals: TelemetrySignal[];
  adaptiveRecommended: boolean;
  updatedAt: number;
}
