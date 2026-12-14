import { ChatOpenAI } from "@langchain/openai";
import { ChatOllama } from "@langchain/ollama";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import {
  FORM_FIELDS_CATALOG,
  FORM_SECTION_LABELS,
  type AdaptiveFieldSchema,
  type AdaptiveStepSchema,
  type AdaptiveUISchema,
  type FormFieldMeta,
  type FormSectionId,
} from "@auragen/shared";
import type { ServerConfig } from "../config/env.js";
import {
  buildAdaptiveSystemPrompt,
  buildAdaptiveUserPrompt,
  type GenerationContextInput,
} from "./adaptiveUiPrompt.js";

export interface LLMGenerationResult {
  rawJsonText: string;
  providerLabel: string;
}

export interface AdaptiveLLMProvider {
  readonly name: string;
  generate(ctx: GenerationContextInput, signal?: AbortSignal): Promise<LLMGenerationResult>;
}

function mapFieldToAdaptiveComponent(
  field: FormFieldMeta,
): AdaptiveFieldSchema["component"] {
  switch (field.type) {
    case "currency":
      return "CurrencyInput";
    case "number":
      return "NumberInput";
    case "select":
      return "SelectInput";
    default:
      return "TextInput";
  }
}

function buildConversationalPrompt(field: FormFieldMeta): string {
  switch (field.key) {
    case "income.monthlySalary":
      return "What is your monthly take-home salary (in ₹)?";
    case "income.additionalIncome":
      return "Do you have any additional monthly income (enter 0 if none)?";
    case "income.annualIncome":
      return "What is your estimated total annual income?";
    case "expenses.monthlyRent":
      return "How much do you pay each month for rent or housing?";
    case "expenses.foodExpenses":
      return "Roughly how much do you spend monthly on food and groceries?";
    case "expenses.transportation":
      return "What are your typical monthly transportation or commute costs?";
    case "expenses.utilities":
      return "How much are your monthly utilities and internet bills?";
    case "expenses.otherExpenses":
      return "Are there any other monthly expenses (EMIs, subscriptions, etc.)?";
    case "personal.fullName":
      return "Let's start simple — what is your legal full name?";
    case "personal.email":
      return "Which email address should we attach to this application?";
    case "personal.phone":
      return "What is your primary contact phone number?";
    case "personal.dateOfBirth":
      return "What is your date of birth?";
    case "personal.residentialAddress":
      return "Where do you currently reside?";
    case "employment.employmentType":
      return "Which employment category best describes your current work?";
    case "employment.companyName":
      return "What is the name of your company or organization?";
    case "employment.jobRole":
      return "What is your current job title or role?";
    case "employment.workExperienceYears":
      return "How many years of professional experience do you have?";
    case "employment.employmentStatus":
      return "What is your current employment status?";
    default:
      return `Please provide your ${field.label.toLowerCase()}.`;
  }
}

/**
 * Builds a deterministic, context-aware AdaptiveUISchema used by MockLLMProvider
 * (local development & automated tests) and as the graceful fallback when a live
 * LLM fails or times out.
 */
export function buildDeterministicAdaptiveSchema(
  ctx: GenerationContextInput,
): AdaptiveUISchema {
  const targetSection: FormSectionId =
    ctx.targetSection === "summary" ? "income" : ctx.targetSection;

  const targetFields = FORM_FIELDS_CATALOG.filter((f) => f.section === targetSection);
  const steps: AdaptiveStepSchema[] = [];

  // Prioritize fields that currently have validation errors or belong to the struggling section
  const prioritizedFields = [...targetFields].sort((a, b) => {
    const aErr = ctx.errorFields.includes(a.key) || ctx.errorFields.includes(a.name) ? 0 : 1;
    const bErr = ctx.errorFields.includes(b.key) || ctx.errorFields.includes(b.name) ? 0 : 1;
    return aErr - bErr;
  });

  prioritizedFields.forEach((field, idx) => {
    steps.push({
      id: `step-${idx + 1}`,
      title: `${FORM_SECTION_LABELS[targetSection]} · Step ${idx + 1}`,
      assistantMessage:
        idx === 0
          ? `I noticed ${FORM_SECTION_LABELS[targetSection].toLowerCase()} felt crowded. Let's take it one question at a time — your earlier answers are safely preserved.`
          : `Great, let's continue with the next detail for ${FORM_SECTION_LABELS[targetSection].toLowerCase()}.`,
      section: targetSection,
      fields: [
        {
          component: mapFieldToAdaptiveComponent(field),
          section: field.section,
          fieldName: field.name,
          label: field.label,
          prompt: buildConversationalPrompt(field),
          helperText: field.helpText,
          placeholder: field.placeholder,
          inputType: field.type,
          required: field.required,
          options: field.options ? [...field.options] : undefined,
          validationHint: ctx.errorFields.includes(field.name)
            ? "This field flagged a validation error earlier — double-check its format."
            : undefined,
        },
      ],
      showFinancialSummary:
        (targetSection === "income" || targetSection === "expenses") &&
        idx === prioritizedFields.length - 1,
    });
  });

  // If the user was struggling in income, also add a concise financial check-in step
  if (targetSection === "income") {
    const rentField = FORM_FIELDS_CATALOG.find((f) => f.key === "expenses.monthlyRent");
    if (rentField) {
      steps.push({
        id: `step-${steps.length + 1}`,
        title: "Quick Expense Check-In",
        assistantMessage:
          "Before we wrap up your income overview, let's confirm your primary housing expense so your remaining monthly balance updates automatically.",
        section: "expenses",
        fields: [
          {
            component: "CurrencyInput",
            section: "expenses",
            fieldName: rentField.name,
            label: rentField.label,
            prompt: buildConversationalPrompt(rentField),
            helperText: rentField.helpText,
            placeholder: rentField.placeholder,
            inputType: rentField.type,
            required: rentField.required,
          },
        ],
        showFinancialSummary: true,
      });
    }
  }

  const issueLabel =
    ctx.metrics.breakdown.rageClicks > 0
      ? "Repeated rapid clicks detected — splitting dense inputs into focused steps."
      : ctx.metrics.breakdown.validationErrors > 0
        ? "Repeated validation errors detected — adding guided prompts and inline hints."
        : "Interaction hesitation detected — simplifying into a conversational flow.";

  const componentsUsed = Array.from(
    new Set([
      "WizardContainer",
      "WizardStep",
      "QuestionPrompt",
      "HelperBanner",
      "SummaryCard",
      "ActionRow",
      ...steps.flatMap((s) => s.fields.map((f) => f.component)),
    ]),
  ) as AdaptiveUISchema["componentsUsed"];

  return {
    schemaVersion: "1.0",
    mode: "conversational-wizard",
    title: `Guided ${FORM_SECTION_LABELS[targetSection]} Assistant`,
    subtitle: "Simplified step-by-step view preserving all previously entered values",
    targetSection,
    detectedIssue: issueLabel,
    rationale: `Cognitive Load Score reached ${ctx.metrics.score}/100 (${ctx.metrics.level}) in ${FORM_SECTION_LABELS[targetSection]}.`,
    componentsUsed,
    steps,
  };
}

export class MockLLMProvider implements AdaptiveLLMProvider {
  public readonly name = "mock-langchain-provider";

  public async generate(ctx: GenerationContextInput): Promise<LLMGenerationResult> {
    const schema = buildDeterministicAdaptiveSchema(ctx);
    return {
      rawJsonText: JSON.stringify(schema),
      providerLabel: this.name,
    };
  }
}

export class OpenAICompatibleProvider implements AdaptiveLLMProvider {
  public readonly name = "openai-compatible";
  private readonly model: ChatOpenAI;

  constructor(private readonly cfg: ServerConfig) {
    this.model = new ChatOpenAI({
      apiKey: cfg.llmApiKey,
      model: cfg.llmModel,
      temperature: 0.2,
      configuration: cfg.llmBaseUrl ? { baseURL: cfg.llmBaseUrl } : undefined,
    });
  }

  public async generate(
    ctx: GenerationContextInput,
    signal?: AbortSignal,
  ): Promise<LLMGenerationResult> {
    const response = await this.model.invoke(
      [
        new SystemMessage(buildAdaptiveSystemPrompt()),
        new HumanMessage(buildAdaptiveUserPrompt(ctx)),
      ],
      { signal },
    );

    const content =
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);

    return {
      rawJsonText: content,
      providerLabel: `${this.name}:${this.cfg.llmModel}`,
    };
  }
}

export class OllamaProvider implements AdaptiveLLMProvider {
  public readonly name = "ollama";
  private readonly model: ChatOllama;

  constructor(private readonly cfg: ServerConfig) {
    this.model = new ChatOllama({
      baseUrl: cfg.ollamaBaseUrl,
      model: cfg.llmModel || "llama3.1",
      temperature: 0.2,
      format: "json",
    });
  }

  public async generate(
    ctx: GenerationContextInput,
    signal?: AbortSignal,
  ): Promise<LLMGenerationResult> {
    const response = await this.model.invoke(
      [
        new SystemMessage(buildAdaptiveSystemPrompt()),
        new HumanMessage(buildAdaptiveUserPrompt(ctx)),
      ],
      { signal },
    );

    const content =
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);

    return {
      rawJsonText: content,
      providerLabel: `${this.name}:${this.cfg.llmModel}`,
    };
  }
}

export class HuggingFaceRouterProvider implements AdaptiveLLMProvider {
  public readonly name = "huggingface";

  constructor(private readonly cfg: ServerConfig) {}

  public async generate(
    ctx: GenerationContextInput,
    signal?: AbortSignal,
  ): Promise<LLMGenerationResult> {
    const endpoint =
      this.cfg.llmBaseUrl ||
      `https://router.huggingface.co/v1/chat/completions`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.cfg.llmApiKey}`,
        "Content-Type": "application/json",
      },
      signal,
      body: JSON.stringify({
        model: this.cfg.huggingfaceModel,
        temperature: 0.2,
        messages: [
          { role: "system", content: buildAdaptiveSystemPrompt() },
          { role: "user", content: buildAdaptiveUserPrompt(ctx) },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Hugging Face provider HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content ?? "";
    return {
      rawJsonText: content,
      providerLabel: `${this.name}:${this.cfg.huggingfaceModel}`,
    };
  }
}

export function createLLMProvider(cfg: ServerConfig): AdaptiveLLMProvider {
  if (cfg.llmProvider === "openai" && cfg.llmApiKey) {
    return new OpenAICompatibleProvider(cfg);
  }
  if (cfg.llmProvider === "ollama") {
    return new OllamaProvider(cfg);
  }
  if (cfg.llmProvider === "huggingface" && cfg.llmApiKey) {
    return new HuggingFaceRouterProvider(cfg);
  }
  return new MockLLMProvider();
}
