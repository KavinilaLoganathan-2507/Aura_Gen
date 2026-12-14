"use client";

import React from "react";
import {
  AlertCircle,
  Clock,
  MousePointerClick,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { useAuraGen } from "@/context/AuraGenContext";
import { AdaptiveApplicationShell } from "@/components/adaptive-ui/AdaptiveApplicationShell";

export default function DemoPage() {
  const {
    formData,
    activeSection,
    setActiveSection,
    updateField,
    setFieldErrors,
    sendTelemetryBatch,
    cognitiveMetrics,
    adaptiveMode,
    setAdaptiveMode,
    triggerAdaptiveUI,
    resetAdaptiveUI,
    simulateFriction,
  } = useAuraGen();

  function prefillSampleData() {
    updateField("personal", "fullName", "Aarav Sharma");
    updateField("personal", "email", "aarav.sharma@example.com");
    updateField("personal", "phone", "+91 98765 43210");
    updateField("personal", "dateOfBirth", "1996-08-14");
    updateField("personal", "residentialAddress", "42 Residency Road, Bengaluru");
    updateField("employment", "companyName", "Acme FinTech Pvt Ltd");
    updateField("employment", "jobRole", "Product Analyst");
    updateField("employment", "workExperienceYears", "4");
    updateField("income", "monthlySalary", "45000");
    setActiveSection("income");
  }

  function simulateHesitation() {
    sendTelemetryBatch([
      {
        id: `demo-hes-${Date.now()}`,
        type: "hesitation",
        section: activeSection,
        fieldName: "monthlySalary",
        timestamp: Date.now(),
        durationMs: 6800,
        detail: "Simulated hesitation (6.8s pause)",
      },
    ]);
  }

  function simulateRepeatedClicks() {
    sendTelemetryBatch([
      {
        id: `demo-rage-${Date.now()}`,
        type: "rage_click",
        section: activeSection,
        fieldName: "monthlySalary",
        timestamp: Date.now(),
        clickCount: 4,
        detail: "Simulated 4 rapid clicks on Monthly Salary",
      },
      {
        id: `demo-rep-${Date.now()}-2`,
        type: "repeated_attempt",
        section: activeSection,
        fieldName: "monthlySalary",
        timestamp: Date.now(),
        clickCount: 3,
        detail: "Simulated repeated re-entry",
      },
    ]);
  }

  function triggerValidationErrors() {
    setFieldErrors((prev) => ({
      ...prev,
      "income.monthlySalary": "Monthly Salary must be a valid non-negative number.",
      "income.annualIncome": "Annual Income is required.",
    }));
    sendTelemetryBatch([
      {
        id: `demo-err-${Date.now()}`,
        type: "validation_error",
        section: "income",
        fieldName: "monthlySalary",
        timestamp: Date.now(),
        errorCount: 2,
        detail: "Simulated repeated validation errors",
      },
    ]);
  }

  return (
    <div className="space-y-6">
      {/* Reviewer Control Deck */}
      <div className="ag-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0b1526]">
              Reviewer Demo &amp; Cognitive Friction Testing Console
            </h2>
            <p className="text-xs text-slate-500">
              Trigger real telemetry signals or simulated failure modes below and verify that entered form state stays intact across adaptive transformations.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 tabular-nums">
              Score: <strong className="text-[#0b1526]">{cognitiveMetrics.score}/100</strong> ({cognitiveMetrics.level})
            </span>
            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 font-medium text-blue-800">
              Mode: {adaptiveMode ? "Adaptive Wizard" : "Normal Form"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={prefillSampleData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0b1526] transition-colors"
          >
            <UserCheck className="h-3.5 w-3.5 text-teal-700" />
            1. Prefill Sample Data
          </button>

          <button
            type="button"
            onClick={simulateHesitation}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            <Clock className="h-3.5 w-3.5 text-amber-600" />
            2. Simulate Hesitation
          </button>

          <button
            type="button"
            onClick={simulateRepeatedClicks}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            <MousePointerClick className="h-3.5 w-3.5 text-rose-700" />
            3. Simulate Rage Clicks
          </button>

          <button
            type="button"
            onClick={triggerValidationErrors}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            <AlertCircle className="h-3.5 w-3.5 text-rose-700" />
            4. Trigger Validation Error
          </button>

          <button
            type="button"
            onClick={() => void simulateFriction("high", activeSection)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 hover:bg-rose-100 transition-colors tabular-nums"
          >
            5. Set High Score (84)
          </button>

          <button
            type="button"
            onClick={() =>
              void triggerAdaptiveUI({
                section: activeSection,
                reason: "simulation",
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-3 py-2 text-xs font-medium text-white hover:bg-blue-900 shadow-xs transition-colors"
          >
            <Sparkles className="h-3.5 w-3.5" />
            6. Trigger Adaptive Wizard
          </button>

          <button
            type="button"
            onClick={() =>
              void triggerAdaptiveUI({
                section: activeSection,
                reason: "simulation",
                simulateFailure: true,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Test AI Failure Fallback
          </button>

          {adaptiveMode ? (
            <button
              type="button"
              onClick={() => setAdaptiveMode(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0b1526] hover:bg-slate-50 transition-colors"
            >
              Switch Back to Normal Form
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void resetAdaptiveUI()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Score
            </button>
          )}
        </div>

        {/* Live Data Preservation Proof Strip */}
        <div className="rounded-lg border border-slate-200/80 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-600 flex flex-wrap gap-x-6 gap-y-1">
          <span>
            Preserved Applicant:{" "}
            <strong className="text-[#0b1526]">
              {formData.personal.fullName || "(empty)"}
            </strong>
          </span>
          <span>
            Preserved Monthly Salary:{" "}
            <strong className="text-[#0b1526] tabular-nums">
              {formData.income.monthlySalary ? `₹${formData.income.monthlySalary}` : "(empty)"}
            </strong>
          </span>
          <span>
            Preserved Monthly Rent:{" "}
            <strong className="text-[#0b1526] tabular-nums">
              {formData.expenses.monthlyRent ? `₹${formData.expenses.monthlyRent}` : "(empty)"}
            </strong>
          </span>
        </div>
      </div>

      {/* Live Form / Adaptive Wizard */}
      <AdaptiveApplicationShell />
    </div>
  );
}
