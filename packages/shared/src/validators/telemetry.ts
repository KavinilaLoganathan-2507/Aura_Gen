import { z } from "zod";

export const formSectionSchema = z.enum([
  "personal",
  "employment",
  "income",
  "expenses",
  "summary",
]);

export const telemetryEventTypeSchema = z.enum([
  "mouse_move",
  "hesitation",
  "click",
  "rage_click",
  "validation_error",
  "field_focus",
  "field_blur",
  "section_switch",
  "repeated_attempt",
]);

export const telemetrySignalSchema = z.object({
  id: z.string().min(1).max(80),
  type: telemetryEventTypeSchema,
  section: formSectionSchema,
  fieldName: z.string().max(80).optional(),
  timestamp: z.number().finite(),
  durationMs: z.number().min(0).max(600000).optional(),
  velocity: z.number().min(0).max(100000).optional(),
  clickCount: z.number().int().min(0).max(1000).optional(),
  errorCount: z.number().int().min(0).max(1000).optional(),
  detail: z.string().max(160).optional(),
});

export const telemetryUpdatePayloadSchema = z.object({
  sessionId: z.string().min(1).max(80),
  currentSection: formSectionSchema,
  signals: z.array(telemetrySignalSchema).max(50),
  filledFields: z.array(z.string().max(80)).max(40),
  errorFields: z.array(z.string().max(80)).max(40),
});

export const uiAdaptiveActivatePayloadSchema = z.object({
  sessionId: z.string().min(1).max(80),
  currentSection: formSectionSchema,
  reason: z.enum(["auto-friction", "manual-trigger", "simulation"]),
  contextSummary: z.object({
    completedSections: z.array(formSectionSchema).max(5),
    errorFields: z.array(z.string().max(80)).max(40),
    filledFieldCount: z.number().int().min(0).max(50),
    monthlyIncomePreview: z.number().min(0).optional(),
    monthlyExpensesPreview: z.number().min(0).optional(),
  }),
});

export const uiAdaptiveResetPayloadSchema = z.object({
  sessionId: z.string().min(1).max(80),
  reason: z.string().max(120).optional(),
});

export const clientToServerMessageSchema = z.discriminatedUnion("event", [
  z.object({
    event: z.literal("telemetry:update"),
    payload: telemetryUpdatePayloadSchema,
  }),
  z.object({
    event: z.literal("ui:adaptive:activate"),
    payload: uiAdaptiveActivatePayloadSchema,
  }),
  z.object({
    event: z.literal("ui:adaptive:reset"),
    payload: uiAdaptiveResetPayloadSchema,
  }),
]);
