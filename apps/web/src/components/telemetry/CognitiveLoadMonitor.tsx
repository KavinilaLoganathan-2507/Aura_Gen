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
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-2xs">
        <strong className="text-slate-900">Methodology Note:</strong> The Cognitive Load Score (0–100) is a{" "}
        <strong>heuristic estimate</strong> derived from observable interaction signals (hesitation duration, rage clicks, validation errors, field dwell time, and section navigation). It is not a direct measurement of human emotions or mental state.
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Cognitive Load Score</span>
            <Activity className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold text-slate-900">
              {cognitiveMetrics.score}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                cognitiveMetrics.level === "high"
                  ? "bg-rose-500"
                  : cognitiveMetrics.level === "moderate"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              style={{ width: `${Math.min(100, cognitiveMetrics.score)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Friction Level</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold capitalize text-slate-900">
            {cognitiveMetrics.level}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            0–39 Low · 40–69 Moderate · 70–100 High
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Difficult Section</span>
            <MousePointerClick className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {cognitiveMetrics.difficultSection
              ? FORM_SECTION_LABELS[cognitiveMetrics.difficultSection]
              : "None detected"}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Field: {cognitiveMetrics.difficultField ?? "—"}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Adaptive UI Status</span>
            <Cpu className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-lg font-semibold capitalize text-slate-900">
            {adaptiveMode ? "Wizard Active" : adaptiveStatus}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Events: {cognitiveMetrics.eventCount} · WS: {wsStatus}
          </div>
        </div>
      </div>

      {/* Dev Simulation Controls & Signal Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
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
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
            >
              Low (18)
            </button>
            <button
              type="button"
              onClick={() => simulateFriction("moderate")}
              className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100"
            >
              Moderate (54)
            </button>
            <button
              type="button"
              onClick={() => simulateFriction("high")}
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 hover:bg-rose-100"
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
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Trigger Adaptive UI Generation
            </button>
            <button
              type="button"
              onClick={() => resetAdaptiveUI()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Telemetry &amp; Normal Mode
            </button>
          </div>

          {/* Breakdown counters */}
          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
            <div className="font-semibold text-slate-800">Signal Breakdown</div>
            <div className="flex justify-between text-slate-600">
              <span>Rage Clicks</span>
              <strong>{cognitiveMetrics.breakdown.rageClicks}</strong>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Validation Errors</span>
              <strong>{cognitiveMetrics.breakdown.validationErrors}</strong>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Repeated Field Attempts</span>
              <strong>{cognitiveMetrics.breakdown.repeatedAttempts}</strong>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Section Switches</span>
              <strong>{cognitiveMetrics.breakdown.backAndForthSwitches}</strong>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Accumulated Hesitation</span>
              <strong>
                {(cognitiveMetrics.breakdown.hesitationMs / 1000).toFixed(1)}s
              </strong>
            </div>
          </div>
        </div>

        {/* Recent Telemetry Activity Stream */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Telemetry Activity
              </h2>
              <p className="text-xs text-slate-500">
                Non-PII interaction events buffered and scored in real time
              </p>
            </div>
            <span className="text-xs text-slate-400">
              Latest {cognitiveMetrics.recentSignals.length} events
            </span>
          </div>

          {cognitiveMetrics.recentSignals.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-8 text-center text-xs text-slate-500">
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
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-700">
                      {sig.type}
                    </span>
                    <span className="text-slate-700 font-medium">
                      {FORM_SECTION_LABELS[sig.section]}
                      {sig.fieldName ? ` · ${sig.fieldName}` : ""}
                    </span>
                    {sig.detail && (
                      <span className="hidden sm:inline text-slate-500">
                        — {sig.detail}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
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
