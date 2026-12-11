"use client";

import React from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  FORM_FIELDS_CATALOG,
  FORM_SECTION_LABELS,
  FORM_SECTION_ORDER,
  calculateFinancialSummary,
  employmentInfoSchema,
  expenseDetailsSchema,
  incomeDetailsSchema,
  personalInfoSchema,
  type FormFieldMeta,
  type FormSectionId,
} from "@auragen/shared";
import { useAuraGen } from "@/context/AuraGenContext";
import { useTelemetry } from "@/hooks/useTelemetry";
import { formatINR } from "@/services/mockData";

export function FinancialApplicationForm() {
  const {
    formData,
    activeSection,
    setActiveSection,
    updateField,
    fieldErrors,
    setFieldErrors,
    completedSections,
    markSectionCompleted,
    applicationSubmitted,
    submittedAt,
    submitApplication,
    resetApplication,
    sendTelemetryBatch,
    cognitiveMetrics,
    adaptiveStatus,
    triggerAdaptiveUI,
    telemetryEnabled,
  } = useAuraGen();

  const {
    handleMouseMove,
    handlePointerClick,
    trackFieldFocus,
    trackFieldBlur,
    trackValidationError,
    flushNow,
  } = useTelemetry({
    enabled: telemetryEnabled && !applicationSubmitted,
    currentSection: activeSection,
    onFlushBatch: sendTelemetryBatch,
  });

  const currentIndex = FORM_SECTION_ORDER.indexOf(activeSection);
  const summaryTotals = calculateFinancialSummary(formData);
  const sectionFields = FORM_FIELDS_CATALOG.filter(
    (f) => f.section === activeSection,
  );

  function getFieldValue(field: FormFieldMeta): string {
    if (field.section === "summary") return "";
    const sectionObj = formData[field.section] as unknown as Record<string, string>;
    return sectionObj[field.name] ?? "";
  }

  function validateSection(section: FormSectionId): boolean {
    if (section === "summary") {
      if (!formData.confirmedAccuracy) {
        setFieldErrors((prev) => ({
          ...prev,
          "summary.confirmedAccuracy":
            "Please confirm that the entered details are accurate.",
        }));
        trackValidationError("confirmedAccuracy", "Accuracy confirmation unchecked");
        flushNow();
        return false;
      }
      return true;
    }

    const schemaMap = {
      personal: personalInfoSchema,
      employment: employmentInfoSchema,
      income: incomeDetailsSchema,
      expenses: expenseDetailsSchema,
    } as const;

    const result = schemaMap[section].safeParse(formData[section]);
    if (result.success) {
      markSectionCompleted(section);
      return true;
    }

    const nextErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const fieldName = String(issue.path[0] ?? "form");
      nextErrors[`${section}.${fieldName}`] = issue.message;
      trackValidationError(fieldName, issue.message);
    }
    setFieldErrors((prev) => ({ ...prev, ...nextErrors }));
    flushNow();
    return false;
  }

  function handleNext() {
    handlePointerClick("btn-next-section", `next:${activeSection}`);
    if (!validateSection(activeSection)) return;
    if (currentIndex < FORM_SECTION_ORDER.length - 1) {
      setActiveSection(FORM_SECTION_ORDER[currentIndex + 1]);
    }
  }

  function handlePrevious() {
    handlePointerClick("btn-prev-section", `prev:${activeSection}`);
    if (currentIndex > 0) {
      setActiveSection(FORM_SECTION_ORDER[currentIndex - 1]);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    handlePointerClick("btn-submit-app", "submit");
    const sectionsToValidate: FormSectionId[] = [
      "personal",
      "employment",
      "income",
      "expenses",
      "summary",
    ];
    for (const sec of sectionsToValidate) {
      if (!validateSection(sec)) {
        setActiveSection(sec);
        return;
      }
    }
    submitApplication();
  }

  if (applicationSubmitted) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-2xs text-center max-w-2xl mx-auto">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-slate-900">
          Financial Application Submitted (Prototype Demo)
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Thank you, <strong>{formData.personal.fullName || "Applicant"}</strong>. All entered data was validated and preserved locally at{" "}
          {submittedAt ? new Date(submittedAt).toLocaleTimeString() : "just now"}.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div>
            <div className="text-slate-500">Monthly Income</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              {formatINR(summaryTotals.totalMonthlyIncome)}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Monthly Expenses</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              {formatINR(summaryTotals.totalMonthlyExpenses)}
            </div>
          </div>
          <div>
            <div className="text-slate-500">Remaining Balance</div>
            <div className="mt-1 text-sm font-semibold text-emerald-700">
              {formatINR(summaryTotals.remainingBalance)}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={resetApplication}
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Start New Demo Application
        </button>
      </div>
    );
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      className="space-y-6"
    >
      {/* Adaptive UI Recommendation Banner when friction rises */}
      {cognitiveMetrics.score >= 40 && (
        <div
          className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border px-4 py-3 ${
            cognitiveMetrics.level === "high"
              ? "border-blue-200 bg-blue-50/80"
              : "border-amber-200 bg-amber-50/70"
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-semibold text-slate-900">
                {cognitiveMetrics.level === "high"
                  ? "High interaction friction detected — Guided Wizard recommended"
                  : "Moderate interaction friction detected"}
              </div>
              <div className="text-slate-600 mt-0.5">
                Heuristic score: <strong>{cognitiveMetrics.score}/100</strong>. Switch to a conversational step-by-step view anytime without losing your entered data.
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={adaptiveStatus === "generating"}
            onClick={() =>
              triggerAdaptiveUI({
                section: activeSection,
                reason: "manual-trigger",
              })
            }
            className="shrink-0 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {adaptiveStatus === "generating"
              ? "Generating Wizard..."
              : "Simplify with AI Wizard"}
          </button>
        </div>
      )}

      {/* Section Stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
          <span>
            Step {currentIndex + 1} of {FORM_SECTION_ORDER.length}:{" "}
            <strong className="text-slate-900">
              {FORM_SECTION_LABELS[activeSection]}
            </strong>
          </span>
          <span>{completedSections.length}/5 sections validated</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {FORM_SECTION_ORDER.map((sec, idx) => {
            const isActive = sec === activeSection;
            const isCompleted = completedSections.includes(sec);
            return (
              <button
                key={sec}
                type="button"
                onClick={() => {
                  handlePointerClick(`tab-${sec}`, sec);
                  setActiveSection(sec);
                }}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  isActive
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : isCompleted
                      ? "border-emerald-200 bg-emerald-50/60 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : isCompleted
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="truncate">{FORM_SECTION_LABELS[sec]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {FORM_SECTION_LABELS[activeSection]}
            </h2>
            <p className="text-xs text-slate-500">
              Local prototype workflow — do not submit real sensitive financial credentials.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              triggerAdaptiveUI({
                section: activeSection,
                reason: "manual-trigger",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 self-start sm:self-auto"
          >
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Switch to Adaptive Wizard
          </button>
        </div>

        {activeSection !== "summary" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sectionFields.map((field) => {
              const errorKey = `${field.section}.${field.name}`;
              const errMsg = fieldErrors[errorKey];
              const value = getFieldValue(field);

              return (
                <div
                  key={field.key}
                  className={field.type === "textarea" ? "md:col-span-2" : ""}
                >
                  <label
                    htmlFor={field.key}
                    className="block text-xs font-medium text-slate-700"
                  >
                    {field.label}
                    {field.required && <span className="text-rose-500 ml-0.5">*</span>}
                  </label>

                  {field.type === "select" ? (
                    <select
                      id={field.key}
                      value={value}
                      onFocus={() => trackFieldFocus(field.name)}
                      onBlur={() => trackFieldBlur(field.name)}
                      onClick={() => handlePointerClick(`field-${field.name}`, field.name)}
                      onChange={(e) =>
                        updateField(field.section, field.name, e.target.value)
                      }
                      className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                        errMsg ? "border-rose-400" : "border-slate-300 focus:border-blue-600"
                      }`}
                    >
                      {field.options?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      id={field.key}
                      rows={2}
                      value={value}
                      placeholder={field.placeholder}
                      onFocus={() => trackFieldFocus(field.name)}
                      onBlur={() => trackFieldBlur(field.name)}
                      onClick={() => handlePointerClick(`field-${field.name}`, field.name)}
                      onChange={(e) =>
                        updateField(field.section, field.name, e.target.value)
                      }
                      className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                        errMsg ? "border-rose-400" : "border-slate-300 focus:border-blue-600"
                      }`}
                    />
                  ) : (
                    <div className="relative mt-1.5">
                      {field.type === "currency" && (
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                          ₹
                        </span>
                      )}
                      <input
                        id={field.key}
                        type={field.type === "currency" ? "number" : field.type}
                        value={value}
                        placeholder={field.placeholder}
                        onFocus={() => trackFieldFocus(field.name)}
                        onBlur={() => trackFieldBlur(field.name)}
                        onClick={() =>
                          handlePointerClick(`field-${field.name}`, field.name)
                        }
                        onChange={(e) =>
                          updateField(field.section, field.name, e.target.value)
                        }
                        className={`w-full rounded-lg border py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          field.type === "currency" ? "pl-7 pr-3" : "px-3"
                        } ${
                          errMsg
                            ? "border-rose-400"
                            : "border-slate-300 focus:border-blue-600"
                        }`}
                      />
                    </div>
                  )}

                  {errMsg ? (
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      {errMsg}
                    </p>
                  ) : (
                    <p className="mt-1 text-[11px] text-slate-500">
                      {field.helpText}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Calculated Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs text-slate-500">Total Monthly Income</div>
                <div className="mt-1 text-xl font-semibold text-slate-900">
                  {formatINR(summaryTotals.totalMonthlyIncome)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs text-slate-500">Total Monthly Expenses</div>
                <div className="mt-1 text-xl font-semibold text-slate-900">
                  {formatINR(summaryTotals.totalMonthlyExpenses)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-blue-50/70 p-4">
                <div className="text-xs text-blue-700">Remaining Balance</div>
                <div
                  className={`mt-1 text-xl font-semibold ${
                    summaryTotals.remainingBalance >= 0
                      ? "text-emerald-700"
                      : "text-rose-700"
                  }`}
                >
                  {formatINR(summaryTotals.remainingBalance)}
                </div>
              </div>
            </div>

            {/* Review Grid */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-3 text-xs">
              <h3 className="font-semibold text-slate-900">Application Review</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600">
                <div>
                  <span className="text-slate-400">Applicant:</span>{" "}
                  <strong className="text-slate-800">
                    {formData.personal.fullName || "—"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Email:</span>{" "}
                  <strong className="text-slate-800">
                    {formData.personal.email || "—"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Employer:</span>{" "}
                  <strong className="text-slate-800">
                    {formData.employment.companyName || "—"} (
                    {formData.employment.jobRole || "—"})
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Savings Rate:</span>{" "}
                  <strong className="text-slate-800">
                    {summaryTotals.savingsRatePercent}%
                  </strong>
                </div>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.confirmedAccuracy}
                onChange={(e) =>
                  updateField("summary", "confirmedAccuracy", e.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                I confirm that the sample/demo application information entered above is accurate for review.
              </span>
            </label>
            {fieldErrors["summary.confirmedAccuracy"] && (
              <p className="text-xs text-rose-600 flex items-center gap-1">
                <AlertCircle className="h-3.5 w-3.5" />
                {fieldErrors["summary.confirmedAccuracy"]}
              </p>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous
          </button>

          {currentIndex < FORM_SECTION_ORDER.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              Next Section
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Submit Application
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
