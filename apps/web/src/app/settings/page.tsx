"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, Shield, Sliders } from "lucide-react";
import { APPROVED_COMPONENT_REGISTRY } from "@auragen/shared";
import { useAuraGen } from "@/context/AuraGenContext";
import { fetchServerHealth } from "@/services/apiClient";

export default function SettingsPage() {
  const {
    autoAdaptEnabled,
    setAutoAdaptEnabled,
    telemetryEnabled,
    setTelemetryEnabled,
    wsStatus,
    resetApplication,
    resetAdaptiveUI,
  } = useAuraGen();

  const [healthInfo, setHealthInfo] = useState<{
    ok: boolean;
    llmProvider: string;
    websocketPath: string;
  } | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  async function refreshHealth() {
    setHealthError(null);
    try {
      const res = await fetchServerHealth();
      setHealthInfo(res);
    } catch (err) {
      setHealthInfo(null);
      setHealthError(
        err instanceof Error ? err.message : "Backend health check unreachable.",
      );
    }
  }

  useEffect(() => {
    let active = true;
    fetchServerHealth()
      .then((res) => {
        if (active) {
          setHealthInfo(res);
          setHealthError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setHealthInfo(null);
          setHealthError(
            err instanceof Error ? err.message : "Backend health check unreachable.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Telemetry & Adaptation Preferences */}
      <div className="ag-card p-6 space-y-5">
        <div className="flex items-center gap-2">
          <div className="rounded-md bg-blue-50 p-1.5 text-blue-800 border border-blue-100">
            <Sliders className="h-3.5 w-3.5" />
          </div>
          <h2 className="text-sm font-semibold text-[#0b1526]">
            Adaptive UI &amp; Telemetry Preferences
          </h2>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <div className="text-xs font-medium text-[#0b1526]">
              Enable Interaction Telemetry
            </div>
            <div className="text-xs text-slate-500">
              Captures non-PII click, hesitation, and validation error events while filling the application form.
            </div>
          </div>
          <input
            type="checkbox"
            checked={telemetryEnabled}
            onChange={(e) => setTelemetryEnabled(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-800 focus:ring-blue-800"
          />
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <div className="text-xs font-medium text-[#0b1526]">
              Auto-Transform on High Friction (&ge; 70/100)
            </div>
            <div className="text-xs text-slate-500">
              Automatically switches from the dense form to the conversational wizard when high friction is detected.
            </div>
          </div>
          <input
            type="checkbox"
            checked={autoAdaptEnabled}
            onChange={(e) => setAutoAdaptEnabled(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-800 focus:ring-blue-800"
          />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => void resetAdaptiveUI()}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            Reset Telemetry Session
          </button>
          <button
            type="button"
            onClick={resetApplication}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            Clear Sample Form Data
          </button>
        </div>
      </div>

      {/* Backend Provider & Security Registry Status */}
      <div className="ag-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-teal-50 p-1.5 text-teal-800 border border-teal-100">
              <Shield className="h-3.5 w-3.5" />
            </div>
            <h2 className="text-sm font-semibold text-[#0b1526]">
              Backend AI Provider &amp; Security Registry
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void refreshHealth()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Recheck
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3">
            <div className="text-slate-500">WebSocket Status</div>
            <div className="mt-1 font-semibold capitalize text-[#0b1526]">
              {wsStatus}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3">
            <div className="text-slate-500">Configured LLM Provider</div>
            <div className="mt-1 font-semibold text-[#0b1526]">
              {healthInfo?.llmProvider ?? (healthError ? "Offline" : "Checking...")}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/80 p-3">
            <div className="text-slate-500">Backend API</div>
            <div className="mt-1 font-semibold text-[#0b1526] flex items-center gap-1">
              {healthInfo?.ok ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-700" />
                  Connected
                </>
              ) : (
                <span className="text-amber-700">
                  {healthError ?? "Connecting..."}
                </span>
              )}
            </div>
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-slate-700 mb-2">
            Approved UI Component Registry (Allowlist)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {APPROVED_COMPONENT_REGISTRY.map((comp) => (
              <span
                key={comp}
                className="rounded-md border border-slate-200 bg-[#0b192c] px-2.5 py-1 font-mono text-[11px] text-slate-100"
              >
                {comp}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
