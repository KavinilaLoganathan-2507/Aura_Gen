import type { FormFieldOption, FormFieldType, FormSectionId } from "./form.js";

export type ApprovedComponentType =
  | "WizardContainer"
  | "WizardStep"
  | "QuestionPrompt"
  | "TextInput"
  | "NumberInput"
  | "CurrencyInput"
  | "SelectInput"
  | "SummaryCard"
  | "HelperBanner"
  | "ActionRow";

export interface AdaptiveFieldSchema {
  component: "TextInput" | "NumberInput" | "CurrencyInput" | "SelectInput";
  section: FormSectionId;
  fieldName: string;
  label: string;
  prompt: string;
  helperText?: string;
  placeholder?: string;
  inputType: FormFieldType;
  required: boolean;
  options?: FormFieldOption[];
  validationHint?: string;
}

export interface AdaptiveStepSchema {
  id: string;
  title: string;
  assistantMessage: string;
  section: FormSectionId;
  fields: AdaptiveFieldSchema[];
  showFinancialSummary?: boolean;
}

export interface AdaptiveUISchema {
  schemaVersion: "1.0";
  mode: "conversational-wizard";
  title: string;
  subtitle: string;
  targetSection: FormSectionId;
  detectedIssue: string;
  rationale: string;
  componentsUsed: ApprovedComponentType[];
  steps: AdaptiveStepSchema[];
}

export interface ASTValidationReport {
  valid: boolean;
  inspectedNodes: number;
  approvedComponents: string[];
  disallowedPatterns: string[];
  errors: string[];
  warnings: string[];
  validatedAt: number;
}

export interface AdaptiveGenerationPayload {
  generationId: string;
  schema: AdaptiveUISchema;
  generatedCodePreview: string;
  astReport: ASTValidationReport;
  provider: string;
  latencyMs: number;
  cached: boolean;
  isFallback: boolean;
  generatedAt: number;
}
