"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  INITIAL_APPLICATION_DATA,
  calculateFinancialSummary,
  classifyCognitiveLoad,
  type AdaptiveGenerationPayload,
  type AdaptiveStatus,
  type CognitiveLoadLevel,
  type CognitiveLoadMetrics,
  type FinancialApplicationData,
  type FormSectionId,
  type ServerToClientMessage,
  type TelemetrySignal,
} from "@auragen/shared";
import {
  useAdaptiveSocket,
  type SocketConnectionStatus,
} from "@/hooks/useAdaptiveSocket";
import {
  generateAdaptiveUiApi,
  resetTelemetrySessionApi,
  simulateCognitiveLoadApi,
} from "@/services/apiClient";

export interface ActivityNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: number;
  tone: "info" | "warning" | "success" | "error";
}

interface AuraGenContextValue {
  sessionId: string;
  formData: FinancialApplicationData;
  activeSection: FormSectionId;
  setActiveSection: (section: FormSectionId) => void;
  updateField: (section: FormSectionId, field: string, value: string | boolean) => void;
  fieldErrors: Record<string, string>;
  setFieldErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  completedSections: FormSectionId[];
  markSectionCompleted: (section: FormSectionId) => void;
  applicationSubmitted: boolean;
  submittedAt: number | null;
  submitApplication: () => void;
  resetApplication: () => void;
  wsStatus: SocketConnectionStatus;
  wsError: string | null;
  cognitiveMetrics: CognitiveLoadMetrics;
  adaptiveStatus: AdaptiveStatus;
  adaptiveMode: boolean;
  setAdaptiveMode: (enabled: boolean) => void;
  generationPayload: AdaptiveGenerationPayload | null;
  generationError: string | null;
  autoAdaptEnabled: boolean;
  setAutoAdaptEnabled: (enabled: boolean) => void;
  telemetryEnabled: boolean;
  setTelemetryEnabled: (enabled: boolean) => void;
  notifications: ActivityNotification[];
  sendTelemetryBatch: (signals: TelemetrySignal[]) => void;
  triggerAdaptiveUI: (options?: {
    section?: FormSectionId;
    reason?: "auto-friction" | "manual-trigger" | "simulation";
    simulateFailure?: boolean;
  }) => Promise<void>;
  resetAdaptiveUI: () => Promise<void>;
  simulateFriction: (level: CognitiveLoadLevel, section?: FormSectionId) => Promise<void>;
}

const AuraGenContext = createContext<AuraGenContextValue | null>(null);

function createInitialMetrics(sessionId: string): CognitiveLoadMetrics {
  return {
    sessionId,
    score: 0,
    level: "low",
    difficultSection: null,
    difficultField: null,
    eventCount: 0,
    breakdown: {
      rageClicks: 0,
      validationErrors: 0,
      hesitationMs: 0,
      repeatedAttempts: 0,
      backAndForthSwitches: 0,
      highVelocityBursts: 0,
      longFieldDwellCount: 0,
    },
    recentSignals: [],
    adaptiveRecommended: false,
    updatedAt: 0,
  };
}

function listFilledFieldKeys(data: FinancialApplicationData): string[] {
  const keys: string[] = [];
  const sections: Array<Exclude<FormSectionId, "summary">> = [
    "personal",
    "employment",
    "income",
    "expenses",
  ];
  for (const sec of sections) {
    const obj = data[sec] as unknown as Record<string, string>;
    for (const [k, v] of Object.entries(obj)) {
      if (typeof v === "string" && v.trim() !== "") {
        keys.push(`${sec}.${k}`);
      }
    }
  }
  return keys;
}

function createSessionId(): string {
  return `auragen-${Math.random().toString(36).slice(2, 10)}`;
}

export function AuraGenProvider({ children }: { children: React.ReactNode }) {
  const [sessionId] = useState<string>(createSessionId);

  const [formData, setFormData] = useState<FinancialApplicationData>(
    INITIAL_APPLICATION_DATA,
  );
  const [activeSection, setActiveSection] = useState<FormSectionId>("personal");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [completedSections, setCompletedSections] = useState<FormSectionId[]>([]);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<number | null>(null);

  const [cognitiveMetrics, setCognitiveMetrics] = useState<CognitiveLoadMetrics>(() =>
    createInitialMetrics(sessionId),
  );
  const [adaptiveStatus, setAdaptiveStatus] = useState<AdaptiveStatus>("monitoring");
  const [adaptiveMode, setAdaptiveMode] = useState(false);
  const [generationPayload, setGenerationPayload] =
    useState<AdaptiveGenerationPayload | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [autoAdaptEnabled, setAutoAdaptEnabled] = useState(true);
  const [telemetryEnabled, setTelemetryEnabled] = useState(true);
  const [notifications, setNotifications] = useState<ActivityNotification[]>([
    {
      id: "init-1",
      title: "Telemetry Monitor Ready",
      detail: "Observing interaction patterns with heuristic scoring (0–100).",
      timestamp: 0,
      tone: "info",
    },
  ]);

  const pushNotification = useCallback(
    (n: Omit<ActivityNotification, "id" | "timestamp">) => {
      setNotifications((prev) =>
        [
          {
            ...n,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: Date.now(),
          },
          ...prev,
        ].slice(0, 12),
      );
    },
    [],
  );

  const handleServerMessage = useCallback(
    (msg: ServerToClientMessage) => {
      if (msg.event === "cognitive-load:update") {
        setCognitiveMetrics(msg.payload);
        return;
      }

      if (msg.event === "ui:generation:start") {
        setAdaptiveStatus("generating");
        setGenerationError(null);
        pushNotification({
          title: "AI UI Adaptation Started",
          detail: `Simplifying ${msg.payload.targetSection} section (Score ${msg.payload.cognitiveScore}/100).`,
          tone: "warning",
        });
        return;
      }

      if (msg.event === "ui:generation:complete") {
        setGenerationPayload(msg.payload);
        setAdaptiveStatus(msg.payload.isFallback ? "fallback" : "active");
        if (autoAdaptEnabled || msg.payload.schema) {
          setAdaptiveMode(true);
        }
        pushNotification({
          title: msg.payload.isFallback
            ? "Fallback Wizard Activated"
            : "Adaptive Conversational Wizard Ready",
          detail: `Validated ${msg.payload.astReport.approvedComponents.length} approved components in ${msg.payload.latencyMs}ms.`,
          tone: msg.payload.isFallback ? "warning" : "success",
        });
        return;
      }

      if (msg.event === "ui:generation:error") {
        setAdaptiveStatus("error");
        setGenerationError(msg.payload.message);
        pushNotification({
          title: "Adaptive Generation Error",
          detail: msg.payload.message,
          tone: "error",
        });
        return;
      }

      if (msg.event === "ui:adaptive:reset") {
        setAdaptiveMode(false);
        setAdaptiveStatus("monitoring");
        setGenerationPayload(null);
        setGenerationError(null);
      }
    },
    [autoAdaptEnabled, pushNotification],
  );

  const { status: wsStatus, lastError: wsError, sendMessage } =
    useAdaptiveSocket(handleServerMessage);

  const updateField = useCallback(
    (section: FormSectionId, field: string, value: string | boolean) => {
      setFormData((prev) => {
        if (section === "summary" && field === "confirmedAccuracy") {
          return { ...prev, confirmedAccuracy: Boolean(value) };
        }
        if (section === "summary") {
          return prev;
        }
        return {
          ...prev,
          [section]: {
            ...prev[section],
            [field]: String(value),
          },
        };
      });
      setFieldErrors((prev) => {
        const key = `${section}.${field}`;
        if (!(key in prev)) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    },
    [],
  );

  const markSectionCompleted = useCallback((section: FormSectionId) => {
    setCompletedSections((prev) =>
      prev.includes(section) ? prev : [...prev, section],
    );
  }, []);

  const submitApplication = useCallback(() => {
    setApplicationSubmitted(true);
    setSubmittedAt(Date.now());
    markSectionCompleted("summary");
    pushNotification({
      title: "Financial Application Submitted (Demo)",
      detail: "All 5 sections completed and preserved across UI modes.",
      tone: "success",
    });
  }, [markSectionCompleted, pushNotification]);

  const resetApplication = useCallback(() => {
    setFormData(INITIAL_APPLICATION_DATA);
    setActiveSection("personal");
    setFieldErrors({});
    setCompletedSections([]);
    setApplicationSubmitted(false);
    setSubmittedAt(null);
  }, []);

  const sendTelemetryBatch = useCallback(
    (signals: TelemetrySignal[]) => {
      if (!telemetryEnabled || signals.length === 0) return;

      const filledFields = listFilledFieldKeys(formData);
      const errorFields = Object.keys(fieldErrors);

      const sent = sendMessage({
        event: "telemetry:update",
        payload: {
          sessionId,
          currentSection: activeSection,
          signals,
          filledFields,
          errorFields,
        },
      });

      // Local preview scoring when backend WebSocket is offline
      if (!sent) {
        setCognitiveMetrics((prev) => {
          let delta = 0;
          const nextBreakdown = { ...prev.breakdown };
          for (const s of signals) {
            if (s.type === "rage_click") {
              delta += 18;
              nextBreakdown.rageClicks += 1;
            } else if (s.type === "validation_error") {
              delta += 14;
              nextBreakdown.validationErrors += 1;
            } else if (s.type === "repeated_attempt") {
              delta += 10;
              nextBreakdown.repeatedAttempts += 1;
            } else if (s.type === "hesitation") {
              delta += 8;
              nextBreakdown.hesitationMs += s.durationMs ?? 0;
            } else if (s.type === "section_switch") {
              delta += 6;
              nextBreakdown.backAndForthSwitches += 1;
            }
          }
          const score = Math.min(100, prev.score + delta);
          return {
            ...prev,
            score,
            level: classifyCognitiveLoad(score),
            difficultSection: signals[signals.length - 1]?.section ?? prev.difficultSection,
            difficultField:
              signals.find((s) => s.fieldName)?.fieldName ?? prev.difficultField,
            eventCount: prev.eventCount + signals.length,
            breakdown: nextBreakdown,
            recentSignals: [...signals.slice().reverse(), ...prev.recentSignals].slice(
              0,
              12,
            ),
            adaptiveRecommended: score >= 70,
            updatedAt: Date.now(),
          };
        });
      }
    },
    [telemetryEnabled, formData, fieldErrors, sendMessage, sessionId, activeSection],
  );

  const triggerAdaptiveUI = useCallback(
    async (options?: {
      section?: FormSectionId;
      reason?: "auto-friction" | "manual-trigger" | "simulation";
      simulateFailure?: boolean;
    }) => {
      const targetSection = options?.section ?? activeSection;
      const summary = calculateFinancialSummary(formData);
      const payload = {
        sessionId,
        currentSection: targetSection,
        reason: options?.reason ?? "manual-trigger",
        contextSummary: {
          completedSections,
          errorFields: Object.keys(fieldErrors),
          filledFieldCount: listFilledFieldKeys(formData).length,
          monthlyIncomePreview: summary.totalMonthlyIncome,
          monthlyExpensesPreview: summary.totalMonthlyExpenses,
        },
      };

      setAdaptiveStatus("generating");
      setGenerationError(null);

      // Prefer REST when simulating failure or bypassing socket, otherwise use WS if connected
      if (options?.simulateFailure || wsStatus !== "connected") {
        try {
          const res = await generateAdaptiveUiApi(payload, {
            simulateFailure: options?.simulateFailure,
          });
          setGenerationPayload(res.generation);
          setAdaptiveStatus(res.generation.isFallback ? "fallback" : "active");
          setAdaptiveMode(true);
          pushNotification({
            title: res.generation.isFallback
              ? "Fallback Interface Activated"
              : "Adaptive Wizard Generated",
            detail: `Provider: ${res.generation.provider} (${res.generation.latencyMs}ms)`,
            tone: res.generation.isFallback ? "warning" : "success",
          });
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Failed to reach adaptive generator.";
          setAdaptiveStatus("error");
          setGenerationError(message);
        }
        return;
      }

      sendMessage({
        event: "ui:adaptive:activate",
        payload,
      });
    },
    [
      activeSection,
      formData,
      sessionId,
      completedSections,
      fieldErrors,
      wsStatus,
      sendMessage,
      pushNotification,
    ],
  );

  const resetAdaptiveUI = useCallback(async () => {
    setAdaptiveMode(false);
    setAdaptiveStatus("monitoring");
    setGenerationPayload(null);
    setGenerationError(null);

    const sent = sendMessage({
      event: "ui:adaptive:reset",
      payload: { sessionId, reason: "user-reset" },
    });

    if (!sent) {
      try {
        const res = await resetTelemetrySessionApi(sessionId);
        setCognitiveMetrics(res.metrics);
      } catch {
        setCognitiveMetrics(createInitialMetrics(sessionId));
      }
    }
  }, [sendMessage, sessionId]);

  const simulateFriction = useCallback(
    async (level: CognitiveLoadLevel, section: FormSectionId = activeSection) => {
      try {
        const res = await simulateCognitiveLoadApi(sessionId, level, section);
        setCognitiveMetrics(res.metrics);
        pushNotification({
          title: `Simulated ${level.toUpperCase()} Friction`,
          detail: `Cognitive Load Score set to ${res.metrics.score}/100 on ${section}.`,
          tone: level === "high" ? "warning" : "info",
        });
      } catch {
        // Fallback local simulation if backend is not started
        const score = level === "high" ? 84 : level === "moderate" ? 54 : 18;
        setCognitiveMetrics((prev) => ({
          ...prev,
          score,
          level,
          difficultSection: section,
          eventCount: prev.eventCount + 1,
          adaptiveRecommended: level === "high",
          updatedAt: Date.now(),
        }));
      }
    },
    [activeSection, sessionId, pushNotification],
  );

  const value = useMemo<AuraGenContextValue>(
    () => ({
      sessionId,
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
      wsStatus,
      wsError,
      cognitiveMetrics,
      adaptiveStatus,
      adaptiveMode,
      setAdaptiveMode,
      generationPayload,
      generationError,
      autoAdaptEnabled,
      setAutoAdaptEnabled,
      telemetryEnabled,
      setTelemetryEnabled,
      notifications,
      sendTelemetryBatch,
      triggerAdaptiveUI,
      resetAdaptiveUI,
      simulateFriction,
    }),
    [
      sessionId,
      formData,
      activeSection,
      updateField,
      fieldErrors,
      completedSections,
      markSectionCompleted,
      applicationSubmitted,
      submittedAt,
      submitApplication,
      resetApplication,
      wsStatus,
      wsError,
      cognitiveMetrics,
      adaptiveStatus,
      adaptiveMode,
      generationPayload,
      generationError,
      autoAdaptEnabled,
      telemetryEnabled,
      notifications,
      sendTelemetryBatch,
      triggerAdaptiveUI,
      resetAdaptiveUI,
      simulateFriction,
    ],
  );

  return (
    <AuraGenContext.Provider value={value}>{children}</AuraGenContext.Provider>
  );
}

export function useAuraGen(): AuraGenContextValue {
  const ctx = useContext(AuraGenContext);
  if (!ctx) {
    throw new Error("useAuraGen must be used inside AuraGenProvider.");
  }
  return ctx;
}
