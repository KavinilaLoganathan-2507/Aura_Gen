import type { ApprovedComponentType } from "../types/adaptive-ui.js";

export const APPROVED_COMPONENT_REGISTRY: readonly ApprovedComponentType[] = [
  "WizardContainer",
  "WizardStep",
  "QuestionPrompt",
  "TextInput",
  "NumberInput",
  "CurrencyInput",
  "SelectInput",
  "SummaryCard",
  "HelperBanner",
  "ActionRow",
] as const;

export const APPROVED_COMPONENT_SET = new Set<string>(APPROVED_COMPONENT_REGISTRY);

export const DESIGN_SYSTEM_TOKENS = {
  theme: "minimal-financial-saas",
  surface: "#FFFFFF",
  mutedSurface: "#F8FAFC",
  border: "#E2E8F0",
  primaryAccent: "#2563EB",
  textPrimary: "#0F172A",
  textSecondary: "#475569",
  borderRadius: "12px",
} as const;
