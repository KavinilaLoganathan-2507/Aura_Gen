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
  theme: "institutional-fintech-saas",
  surface: "#FFFFFF",
  mutedSurface: "#F4F6F9",
  sidebarSurface: "#0B192C",
  border: "#E2E8F0",
  primaryAccent: "#1E40AF",
  secondaryAccent: "#0F766E",
  textPrimary: "#0B1526",
  textSecondary: "#475569",
  borderRadius: "12px",
} as const;
