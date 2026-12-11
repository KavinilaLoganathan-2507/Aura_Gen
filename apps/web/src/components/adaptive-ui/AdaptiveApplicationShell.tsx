"use client";

import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useAuraGen } from "@/context/AuraGenContext";
import { FinancialApplicationForm } from "@/components/financial-form/FinancialApplicationForm";
import { AdaptiveErrorBoundary } from "@/components/common/AdaptiveErrorBoundary";

const DynamicAdaptiveWizard = dynamic(
  () =>
    import("@/components/adaptive-ui/AdaptiveWizardRenderer").then(
      (mod) => mod.AdaptiveWizardRenderer,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-xl border border-slate-200 bg-white p-8 flex items-center justify-center gap-2 text-xs text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        Loading validated adaptive wizard...
      </div>
    ),
  },
);

export function AdaptiveApplicationShell() {
  const {
    adaptiveMode,
    setAdaptiveMode,
    adaptiveStatus,
    generationPayload,
    generationError,
    resetAdaptiveUI,
  } = useAuraGen();

  return (
    <div className="space-y-4">
      {adaptiveStatus === "generating" && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 flex items-center gap-2.5 text-xs text-blue-800">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          Analyzing interaction context and validating simplified wizard via Babel AST...
        </div>
      )}

      {generationError && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {generationError} Standard form remains active with all data preserved.
        </div>
      )}

      <AdaptiveErrorBoundary onReset={() => void resetAdaptiveUI()}>
        <AnimatePresence mode="wait">
          {adaptiveMode && generationPayload ? (
            <motion.div
              key="adaptive-mode"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2 }}
            >
              <Suspense
                fallback={
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
                    Preparing adaptive interface...
                  </div>
                }
              >
                <DynamicAdaptiveWizard
                  generation={generationPayload}
                  onReturnToNormal={() => setAdaptiveMode(false)}
                />
              </Suspense>
            </motion.div>
          ) : (
            <motion.div
              key="normal-mode"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.2 }}
            >
              <FinancialApplicationForm />
            </motion.div>
          )}
        </AnimatePresence>
      </AdaptiveErrorBoundary>
    </div>
  );
}
