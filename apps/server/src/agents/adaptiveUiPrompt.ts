import {
  APPROVED_COMPONENT_REGISTRY,
  DESIGN_SYSTEM_TOKENS,
  FORM_FIELDS_CATALOG,
  FORM_SECTION_LABELS,
  type CognitiveLoadMetrics,
  type FormSectionId,
} from "@auragen/shared";

export interface GenerationContextInput {
  targetSection: FormSectionId;
  metrics: CognitiveLoadMetrics;
  completedSections: FormSectionId[];
  errorFields: string[];
  filledFieldCount: number;
  monthlyIncomePreview?: number;
  monthlyExpensesPreview?: number;
}

export function buildAdaptiveSystemPrompt(): string {
  return [
    "You are AuraGen's Adaptive UI Architect.",
    "Your job is to simplify a complex multi-section financial application form into a calm, conversational, step-by-step wizard when interaction friction is detected.",
    "",
    "STRICT DESIGN SYSTEM RULES:",
    `- Theme: ${DESIGN_SYSTEM_TOKENS.theme} (white surface ${DESIGN_SYSTEM_TOKENS.surface}, muted ${DESIGN_SYSTEM_TOKENS.mutedSurface}, accent ${DESIGN_SYSTEM_TOKENS.primaryAccent})`,
    "- Ask 1 to 2 related questions per WizardStep with clear, encouraging language.",
    "- Preserve existing user field names and sections EXACTLY as specified in the catalog.",
    "- NEVER invent or alter user-entered values.",
    `- ONLY reference components from the Approved Component Registry: ${APPROVED_COMPONENT_REGISTRY.join(", ")}.`,
    "- Output MUST be valid JSON matching schemaVersion '1.0' and mode 'conversational-wizard'.",
    "- Do NOT wrap JSON in markdown fences or include JavaScript code.",
  ].join("\n");
}

export function buildAdaptiveUserPrompt(ctx: GenerationContextInput): string {
  const sectionFields = FORM_FIELDS_CATALOG.filter((f) => f.section === ctx.targetSection);
  const allRelevantFields =
    sectionFields.length > 0
      ? sectionFields
      : FORM_FIELDS_CATALOG.filter((f) => f.section === "income" || f.section === "expenses");

  return JSON.stringify(
    {
      task: "Generate an AdaptiveUISchema conversational wizard focused on the user's current friction point, followed by remaining sections if needed.",
      currentSection: {
        id: ctx.targetSection,
        label: FORM_SECTION_LABELS[ctx.targetSection],
      },
      cognitiveFriction: {
        score: ctx.metrics.score,
        level: ctx.metrics.level,
        difficultSection: ctx.metrics.difficultSection,
        difficultField: ctx.metrics.difficultField,
        breakdown: ctx.metrics.breakdown,
      },
      formContext: {
        completedSections: ctx.completedSections,
        errorFields: ctx.errorFields,
        filledFieldCount: ctx.filledFieldCount,
        monthlyIncomePreview: ctx.monthlyIncomePreview ?? null,
        monthlyExpensesPreview: ctx.monthlyExpensesPreview ?? null,
      },
      fieldCatalogForTargetSection: allRelevantFields,
      requiredJsonShape: {
        schemaVersion: "1.0",
        mode: "conversational-wizard",
        title: "string",
        subtitle: "string",
        targetSection: ctx.targetSection,
        detectedIssue: "string",
        rationale: "string",
        componentsUsed: ["WizardContainer", "WizardStep", "QuestionPrompt", "CurrencyInput", "ActionRow"],
        steps: [
          {
            id: "step-1",
            title: "string",
            assistantMessage: "string",
            section: ctx.targetSection,
            fields: [
              {
                component: "CurrencyInput | TextInput | NumberInput | SelectInput",
                section: ctx.targetSection,
                fieldName: "exact field name from catalog",
                label: "string",
                prompt: "conversational question",
                helperText: "optional concise tip",
                placeholder: "optional example",
                inputType: "text | email | tel | date | number | currency | select | textarea",
                required: true,
              },
            ],
            showFinancialSummary: false,
          },
        ],
      },
    },
    null,
    2,
  );
}
