"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { FORM_SECTION_LABELS, FORM_SECTION_ORDER } from "@auragen/shared";
import { useAuraGen } from "@/context/AuraGenContext";
import { AdaptiveWizardRenderer } from "@/components/adaptive-ui/AdaptiveWizardRenderer";

export default function AdaptivePage() {
  const {
    generationPayload,
    adaptiveStatus,
    activeSection,
    triggerAdaptiveUI,
    setAdaptiveMode,
  } = useAuraGen();

  if (generationPayload) {
    return (
      <AdaptiveWizardRenderer
        generation={generationPayload}
        onReturnToNormal={() => setAdaptiveMode(false)}
      />
    );
  }

  return (
    <div className="ag-card p-8 max-w-2xl mx-auto space-y-5">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800 border border-blue-100">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-[#0b1526]">
            Adaptive Conversational Wizard
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            No adaptive wizard has been generated in this session yet. Trigger one manually for any section below, or interact with the Financial Application form until cognitive friction exceeds 70/100.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {FORM_SECTION_ORDER.filter((s) => s !== "summary").map((sec) => (
          <button
            key={sec}
            type="button"
            disabled={adaptiveStatus === "generating"}
            onClick={() =>
              triggerAdaptiveUI({ section: sec, reason: "manual-trigger" })
            }
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-left text-xs font-medium text-[#0b1526] hover:border-blue-300 hover:bg-blue-50/60 transition-colors"
          >
            <span>
              Simplify {FORM_SECTION_LABELS[sec]}
              {sec === activeSection ? " (Current)" : ""}
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-blue-800" />
          </button>
        ))}
      </div>

      <div className="border-t border-slate-100 pt-4 text-xs text-slate-500 flex justify-between items-center">
        <span>All previously entered form values stay intact.</span>
        <Link href="/application" className="text-blue-800 font-medium hover:text-blue-900 hover:underline">
          Go to Standard Form
        </Link>
      </div>
    </div>
  );
}
