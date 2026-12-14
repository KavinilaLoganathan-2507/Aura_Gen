import type { CognitiveLoadLevel } from "../types/telemetry.js";

export const COGNITIVE_THRESHOLDS = {
  lowMax: 39,
  moderateMin: 40,
  moderateMax: 69,
  highMin: 70,
  maxScore: 100,
} as const;

export const TELEMETRY_WEIGHTS = {
  rageClick: 18,
  validationError: 14,
  repeatedAttempt: 10,
  backAndForthSwitch: 8,
  hesitationPerSecond: 2.5,
  longFieldDwell: 7,
  highVelocityBurst: 4,
} as const;

export function classifyCognitiveLoad(score: number): CognitiveLoadLevel {
  if (score >= COGNITIVE_THRESHOLDS.highMin) {
    return "high";
  }
  if (score >= COGNITIVE_THRESHOLDS.moderateMin) {
    return "moderate";
  }
  return "low";
}
