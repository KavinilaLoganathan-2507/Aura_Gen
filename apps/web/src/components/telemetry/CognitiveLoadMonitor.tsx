"use client";

import React from "react";
import {
  Activity,
  AlertTriangle,
  Cpu,
  MousePointerClick,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { FORM_SECTION_LABELS } from "@auragen/shared";
import { useAuraGen } from "@/context/AuraGenContext";

export function CognitiveLoadMonitor() {
  const {
    cognitiveMetrics,
    adaptiveStatus,
    adaptiveMode,
    wsStatus,
    simulateFriction,
    triggerAdaptiveUI,
    resetAdaptiveUI,
  } = useAuraGen();

  return (
    <div className="space-y-6">
      {/* Heuristic Clarification Banner */}
      <div className="ag-card border-l-4 border-l-blue-800 p-4 text-xs text-slate-600">
        <strong className="text-[#0b1526]">Methodology Note:</strong> The Cognitive Load Score (0–100) is a{" "}
        <strong className="text-[#0b1526]">heuristic estimate</strong> derived from observable interaction signals (hesitation duration, rage clicks, validation errors, field dwell time, and section navigation). It is not a direct measurement of human emotions or mental state.
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ag-card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Cognitive Load Score</span>
            <div className="rounded-md bg-blue-50 p-1.5 text-blue-800 border border-blue-100">
              <Activity className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5 tabular-nums">
            <span className="text-3xl font-semibold text-[#0b1526]">
              {cognitiveMetrics.score}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                cognitiveMetrics.level === "high"
                  ? "bg-rose-600"
                  : cognitiveMetrics.level === "moderate"
                    ? "bg-amber-500"
                    : "bg-teal-600"
              }`}
              style={{ width: `${Math.min(100, cognitiveMetrics.score)}%` }}
            />
          </div>
        </div>

        <div className="ag-card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Friction Level</span>
            <div className="rounded-md bg-amber-50 p-1.5 text-amber-700 border border-amber-100">
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-2xl font-semibold capitalize text-[#0b1526]">
            {cognitiveMetrics.level}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            0–39 Low · 40–69 Moderate · 70–100 High
          </div>
        </div>

        <div className="ag-card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Difficult Section</span>
            <div className="rounded-md bg-slate-100 p-1.5 text-slate-700 border border-slate-200">
              <MousePointerClick className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-lg font-semibold text-[#0b1526]">
            {cognitiveMetrics.difficultSection
              ? FORM_SECTION_LABELS[cognitiveMetrics.difficultSection]
              : "None detected"}
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Field: <span className="font-mono text-slate-700">{cognitiveMetrics.difficultField ?? "—"}</span>
          </div>
        </div>

        <div className="ag-card-interactive p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Adaptive UI Status</span>
            <div className="rounded-md bg-teal-50 p-1.5 text-teal-800 border border-teal-100">
              <Cpu className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 text-lg font-semibold capitalize text-[#0b1526]">
            {adaptiveMode ? "Wizard Active" : adaptiveStatus}
          </div>
          <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
            Events: {cognitiveMetrics.eventCount} · WS: {wsStatus}
          </div>
        </div>
      </div>

      {/* Dev Simulation Controls & Signal Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="ag-card p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#0b1526]">
              Development Simulation Controls
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Inject synthetic friction levels to evaluate adaptive threshold transitions.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => simulateFriction("low")}
              className="rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800 hover:bg-teal-100 transition-colors tabular-nums"
            >
              Low (18)
            </button>
            <button
              type="button"
              onClick={() => simulateFriction("moderate")}
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100 transition-colors tabular-nums"
            >
              Moderate (54)
            </button>
            <button
              type="button"
              onClick={() => simulateFriction("high")}
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 hover:bg-rose-100 transition-colors tabular-nums"
            >
              High (84)
            </button>
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() =>
                triggerAdaptiveUI({
                  section: cognitiveMetrics.difficultSection ?? "income",
                  reason: "simulation",
                })
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-800 px-3 py-2 text-xs font-medium text-white hover:bg-blue-900 shadow-xs transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Trigger Adaptive UI Generation
            </button>
            <button
              type="button"
              onClick={() => resetAdaptiveUI()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Telemetry &amp; Normal Mode
            </button>
          </div>

          {/* Breakdown counters */}
          <div className="border-t border-slate-100 pt-4 space-y-2.5 text-xs">
            <div className="font-semibold text-[#0b1526]">Signal Breakdown</div>
            <div className="flex justify-between text-slate-600 tabular-nums">
              <span>Rage Clicks</span>
              <strong className="text-[#0b1526]">{cognitiveMetrics.breakdown.rageClicks}</strong>
            </div>
            <div className="flex justify-between text-slate-600 tabular-nums">
              <span>Validation Errors</span>
              <strong className="text-[#0b1526]">{cognitiveMetrics.breakdown.validationErrors}</strong>
            </div>
            <div className="flex justify-between text-slate-600 tabular-nums">
              <span>Repeated Field Attempts</span>
              <strong className="text-[#0b1526]">{cognitiveMetrics.breakdown.repeatedAttempts}</strong>
            </div>
            <div className="flex justify-between text-slate-600 tabular-nums">
              <span>Section Switches</span>
              <strong className="text-[#0b1526]">{cognitiveMetrics.breakdown.backAndForthSwitches}</strong>
            </div>
            <div className="flex justify-between text-slate-600 tabular-nums">
              <span>Accumulated Hesitation</span>
              <strong className="text-[#0b1526]">
                {(cognitiveMetrics.breakdown.hesitationMs / 1000).toFixed(1)}s
              </strong>
            </div>
          </div>
        </div>

        {/* Recent Telemetry Activity Stream */}
        <div className="lg:col-span-2 ag-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#0b1526]">
                Recent Telemetry Activity
              </h2>
              <p className="text-xs text-slate-500">
                Non-PII interaction events buffered and scored in real time
              </p>
            </div>
            <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
              Latest {cognitiveMetrics.recentSignals.length} events
            </span>
          </div>

          {cognitiveMetrics.recentSignals.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
              No interaction events recorded yet. Interact with the Financial Application form or use a simulation trigger.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {cognitiveMetrics.recentSignals.map((sig) => (
                <div
                  key={sig.id}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-md bg-[#0b192c] px-2 py-0.5 font-mono text-[11px] text-slate-100">
                      {sig.type}
                    </span>
                    <span className="text-[#0b1526] font-medium">
                      {FORM_SECTION_LABELS[sig.section]}
                      {sig.fieldName ? ` · ${sig.fieldName}` : ""}
                    </span>
                    {sig.detail && (
                      <span className="hidden sm:inline text-slate-500">
                        — {sig.detail}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {new Date(sig.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
