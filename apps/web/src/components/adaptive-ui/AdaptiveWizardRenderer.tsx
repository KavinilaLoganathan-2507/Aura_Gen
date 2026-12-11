"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  APPROVED_COMPONENT_SET,
  calculateFinancialSummary,
  employmentInfoSchema,
  expenseDetailsSchema,
  incomeDetailsSchema,
  personalInfoSchema,
  type AdaptiveFieldSchema,
  type AdaptiveGenerationPayload,
  type FormSectionId,
} from "@auragen/shared";
import { useAuraGen } from "@/context/AuraGenContext";
import { formatINR } from "@/services/mockData";

function ApprovedFieldInput({
  field,
  value,
  error,
  onChange,
}: {
  field: AdaptiveFieldSchema;
  value: string;
  error?: string;
  onChange: (val: string) => void;
}) {
  // Enforce Approved Component Registry check at render boundary
  if (!APPROVED_COMPONENT_SET.has(field.component)) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
        Blocked unapproved component: {field.component}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="text-base font-medium text-slate-900">{field.prompt}</div>
      {field.helperText && (
        <p className="text-xs text-slate-500">{field.helperText}</p>
      )}
      {field.validationHint && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          {field.validationHint}
        </p>
      )}

      <div className="pt-1">
        <label
          htmlFor={`wizard-${field.section}-${field.fieldName}`}
          className="block text-xs font-medium text-slate-600 mb-1"
        >
          {field.label}
          {field.required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>

        {field.component === "SelectInput" ? (
          <select
            id={`wizard-${field.section}-${field.fieldName}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : field.component === "CurrencyInput" ? (
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
              ₹
            </span>
            <input
              id={`wizard-${field.section}-${field.fieldName}`}
              type="number"
              value={value}
              placeholder={field.placeholder}
              onChange={(e) => onChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white pl-8 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        ) : (
          <input
            id={`wizard-${field.section}-${field.fieldName}`}
            type={field.component === "NumberInput" ? "number" : field.inputType === "textarea" ? "text" : field.inputType}
            value={value}
            placeholder={field.placeholder}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        )}
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-xs text-rose-600">
          <AlertCircle className="h-3.5 w-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}

export function AdaptiveWizardRenderer({
  generation,
  onReturnToNormal,
  onCompleteWizard,
}: {
  generation: AdaptiveGenerationPayload;
  onReturnToNormal: () => void;
  onCompleteWizard?: () => void;
}) {
  const { formData, updateField, markSectionCompleted, setActiveSection } =
    useAuraGen();
  const [stepIdx, setStepIdx] = useState(0);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [showAstDetails, setShowAstDetails] = useState(false);

  const steps = generation.schema.steps;
  const currentStep = steps[Math.min(stepIdx, steps.length - 1)];
  const summaryTotals = calculateFinancialSummary(formData);

  function getValue(section: FormSectionId, fieldName: string): string {
    if (section === "summary") return "";
    const secObj = formData[section] as unknown as Record<string, string>;
    return secObj[fieldName] ?? "";
  }

  function validateCurrentStep(): boolean {
    const errs: Record<string, string> = {};
    const schemaBySection = {
      personal: personalInfoSchema,
      employment: employmentInfoSchema,
      income: incomeDetailsSchema,
      expenses: expenseDetailsSchema,
    } as const;

    for (const field of currentStep.fields) {
      if (field.section === "summary") continue;
      const sectionSchema = schemaBySection[field.section];
      const parsed = sectionSchema.safeParse(formData[field.section]);
      if (!parsed.success) {
        const match = parsed.error.issues.find(
          (i) => String(i.path[0]) === field.fieldName,
        );
        if (match) {
          errs[`${field.section}.${field.fieldName}`] = match.message;
        }
      }
    }

    setStepErrors(errs);
    if (Object.keys(errs).length === 0) {
      if (currentStep.section !== "summary") {
        // Check if entire section is valid to mark section badge complete
        const fullCheck = schemaBySection[currentStep.section].safeParse(
          formData[currentStep.section],
        );
        if (fullCheck.success) {
          markSectionCompleted(currentStep.section);
        }
      }
      return true;
    }
    return false;
  }

  function handleNextStep() {
    if (!validateCurrentStep()) return;
    if (stepIdx < steps.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      setActiveSection("summary");
      onCompleteWizard?.();
      onReturnToNormal();
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.22 }}
      className="space-y-5"
    >
      {/* Wizard Header Banner (WizardContainer + HelperBanner) */}
      <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  {generation.schema.title}
                </h2>
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  {generation.isFallback ? "Verified Fallback" : "AST Validated"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {generation.schema.detectedIssue}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onReturnToNormal}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Normal Form
          </button>
        </div>

        {/* Step progress bar */}
        <div className="mt-4 flex items-center gap-2">
          {steps.map((s, i) => (
            <div
              key={s.id}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= stepIdx ? "bg-blue-600" : "bg-slate-100"
              }`}
            />
          ))}
          <span className="ml-2 text-xs font-medium text-slate-500">
            {stepIdx + 1} / {steps.length}
          </span>
        </div>
      </div>

      {/* Conversational Step Card (WizardStep + QuestionPrompt) */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-700">
              <div className="font-semibold text-slate-900 mb-1">
                {currentStep.title}
              </div>
              {currentStep.assistantMessage}
            </div>

            {currentStep.fields.map((field) => (
              <ApprovedFieldInput
                key={`${field.section}.${field.fieldName}`}
                field={field}
                value={getValue(field.section, field.fieldName)}
                error={stepErrors[`${field.section}.${field.fieldName}`]}
                onChange={(val) => {
                  updateField(field.section, field.fieldName, val);
                  setStepErrors((prev) => {
                    const copy = { ...prev };
                    delete copy[`${field.section}.${field.fieldName}`];
                    return copy;
                  });
                }}
              />
            ))}

            {/* SummaryCard when applicable */}
            {currentStep.showFinancialSummary && (
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="text-slate-500">Monthly Income</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {formatINR(summaryTotals.totalMonthlyIncome)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Monthly Expenses</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    {formatINR(summaryTotals.totalMonthlyExpenses)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500">Remaining Balance</div>
                  <div className="mt-0.5 text-sm font-semibold text-emerald-700">
                    {formatINR(summaryTotals.remainingBalance)}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* ActionRow */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <button
            type="button"
            onClick={handleNextStep}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            {stepIdx < steps.length - 1 ? (
              <>
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Finish &amp; Review Summary
              </>
            )}
          </button>
        </div>
      </div>

      {/* Security & AST Audit Disclosure */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-700">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>
              Provider: <strong>{generation.provider}</strong> · AST Nodes:{" "}
              <strong>{generation.astReport.inspectedNodes}</strong> · Latency:{" "}
              <strong>{generation.latencyMs}ms</strong>
              {generation.cached ? " (Cached)" : ""}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAstDetails((v) => !v)}
            className="inline-flex items-center gap-1 text-blue-600 font-medium hover:underline"
          >
            <Code2 className="h-3.5 w-3.5" />
            {showAstDetails ? "Hide AST Preview" : "Inspect AST Validation"}
          </button>
        </div>

        {showAstDetails && (
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            <div className="text-[11px] text-slate-500">
              Approved Registry Components:{" "}
              <span className="font-mono text-slate-700">
                {generation.astReport.approvedComponents.join(", ")}
              </span>
            </div>
            <pre className="max-h-56 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-100 font-mono">
              {generation.generatedCodePreview}
            </pre>
          </div>
        )}
      </div>
    </motion.div>
  );
}
