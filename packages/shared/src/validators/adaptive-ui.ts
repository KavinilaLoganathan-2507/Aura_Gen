import { z } from "zod";
import { APPROVED_COMPONENT_REGISTRY } from "../constants/component-registry.js";
import { formSectionSchema } from "./telemetry.js";

const approvedComponentEnum = z.enum(
  APPROVED_COMPONENT_REGISTRY as unknown as [
    (typeof APPROVED_COMPONENT_REGISTRY)[number],
    ...(typeof APPROVED_COMPONENT_REGISTRY)[number][],
  ],
);

export const adaptiveFieldSchema = z.object({
  component: z.enum(["TextInput", "NumberInput", "CurrencyInput", "SelectInput"]),
  section: formSectionSchema,
  fieldName: z.string().min(1).max(60),
  label: z.string().min(1).max(100),
  prompt: z.string().min(1).max(240),
  helperText: z.string().max(240).optional(),
  placeholder: z.string().max(120).optional(),
  inputType: z.enum(["text", "email", "tel", "date", "number", "currency", "select", "textarea"]),
  required: z.boolean(),
  options: z
    .array(
      z.object({
        label: z.string().min(1).max(80),
        value: z.string().min(1).max(80),
      }),
    )
    .optional(),
  validationHint: z.string().max(160).optional(),
});

export const adaptiveStepSchema = z.object({
  id: z.string().min(1).max(60),
  title: z.string().min(1).max(120),
  assistantMessage: z.string().min(1).max(320),
  section: formSectionSchema,
  fields: z.array(adaptiveFieldSchema).min(1).max(4),
  showFinancialSummary: z.boolean().optional(),
});

export const adaptiveUISchemaValidator = z.object({
  schemaVersion: z.literal("1.0"),
  mode: z.literal("conversational-wizard"),
  title: z.string().min(1).max(120),
  subtitle: z.string().min(1).max(240),
  targetSection: formSectionSchema,
  detectedIssue: z.string().min(1).max(200),
  rationale: z.string().min(1).max(320),
  componentsUsed: z.array(approvedComponentEnum).min(1),
  steps: z.array(adaptiveStepSchema).min(1).max(8),
});
