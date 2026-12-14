"use client";

import { useCallback, useEffect, useRef } from "react";
import type {
  FormSectionId,
  TelemetryEventType,
  TelemetrySignal,
} from "@auragen/shared";

interface UseTelemetryOptions {
  enabled: boolean;
  currentSection: FormSectionId;
  onFlushBatch: (signals: TelemetrySignal[]) => void;
}

const FLUSH_INTERVAL_MS = 900;
const HESITATION_THRESHOLD_MS = 3500;
const RAGE_CLICK_WINDOW_MS = 900;

export function useTelemetry({
  enabled,
  currentSection,
  onFlushBatch,
}: UseTelemetryOptions) {
  const queueRef = useRef<TelemetrySignal[]>([]);
  const lastMouseSampleRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastActivityRef = useRef<number>(0);
  const hesitationFiredRef = useRef<boolean>(false);
  const clickWindowRef = useRef<{ targetKey: string; timestamps: number[] }>({
    targetKey: "",
    timestamps: [],
  });
  const fieldFocusStartRef = useRef<Record<string, number>>({});
  const fieldTouchCountsRef = useRef<Record<string, number>>({});
  const previousSectionRef = useRef<FormSectionId>(currentSection);
  const onFlushRef = useRef(onFlushBatch);

  useEffect(() => {
    onFlushRef.current = onFlushBatch;
  }, [onFlushBatch]);

  useEffect(() => {
    lastActivityRef.current = Date.now();
  }, []);

  const enqueueSignal = useCallback(
    (
      type: TelemetryEventType,
      section: FormSectionId,
      extra?: Omit<TelemetrySignal, "id" | "type" | "section" | "timestamp">,
    ) => {
      if (!enabled) return;
      queueRef.current.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        type,
        section,
        timestamp: Date.now(),
        ...extra,
      });
    },
    [enabled],
  );

  // Flush queued telemetry signals in throttled batches (never 1 WS message per mouse event)
  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => {
      if (queueRef.current.length > 0) {
        const batch = queueRef.current.splice(0, 30);
        onFlushRef.current(batch);
      }
    }, FLUSH_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [enabled]);

  // Monitor hesitation duration when user pauses inside the active form
  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => {
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs >= HESITATION_THRESHOLD_MS && !hesitationFiredRef.current) {
        hesitationFiredRef.current = true;
        enqueueSignal("hesitation", currentSection, {
          durationMs: idleMs,
          detail: `Paused for ${(idleMs / 1000).toFixed(1)}s`,
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [enabled, currentSection, enqueueSignal]);

  // Track section back-and-forth navigation
  useEffect(() => {
    if (previousSectionRef.current !== currentSection) {
      enqueueSignal("section_switch", currentSection, {
        detail: `${previousSectionRef.current} -> ${currentSection}`,
      });
      previousSectionRef.current = currentSection;
    }
  }, [currentSection, enqueueSignal]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (!enabled) return;
      const now = Date.now();
      lastActivityRef.current = now;
      hesitationFiredRef.current = false;

      const prev = lastMouseSampleRef.current;
      if (!prev) {
        lastMouseSampleRef.current = { x: e.clientX, y: e.clientY, t: now };
        return;
      }

      const dt = now - prev.t;
      if (dt < 180) return;

      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      const distance = Math.hypot(dx, dy);
      const velocity = Math.round((distance / dt) * 1000);
      lastMouseSampleRef.current = { x: e.clientX, y: e.clientY, t: now };

      if (velocity >= 1800) {
        enqueueSignal("mouse_move", currentSection, {
          velocity,
          detail: `Rapid pointer sweep (${velocity} px/s)`,
        });
      }
    },
    [enabled, currentSection, enqueueSignal],
  );

  const handlePointerClick = useCallback(
    (targetKey: string, fieldName?: string) => {
      if (!enabled) return;
      const now = Date.now();
      lastActivityRef.current = now;
      hesitationFiredRef.current = false;

      const win = clickWindowRef.current;
      const recent =
        win.targetKey === targetKey
          ? win.timestamps.filter((ts) => now - ts <= RAGE_CLICK_WINDOW_MS)
          : [];
      recent.push(now);
      clickWindowRef.current = { targetKey, timestamps: recent };

      if (recent.length >= 3) {
        enqueueSignal("rage_click", currentSection, {
          fieldName,
          clickCount: recent.length,
          detail: `${recent.length} rapid clicks on ${fieldName ?? targetKey}`,
        });
        clickWindowRef.current.timestamps = [];
      } else {
        enqueueSignal("click", currentSection, {
          fieldName,
          clickCount: 1,
        });
      }
    },
    [enabled, currentSection, enqueueSignal],
  );

  const trackFieldFocus = useCallback(
    (fieldName: string) => {
      if (!enabled) return;
      lastActivityRef.current = Date.now();
      hesitationFiredRef.current = false;
      fieldFocusStartRef.current[fieldName] = Date.now();

      const touches = (fieldTouchCountsRef.current[fieldName] ?? 0) + 1;
      fieldTouchCountsRef.current[fieldName] = touches;

      enqueueSignal("field_focus", currentSection, { fieldName });
      if (touches >= 3) {
        enqueueSignal("repeated_attempt", currentSection, {
          fieldName,
          clickCount: touches,
          detail: `Re-entered ${fieldName} (${touches}x)`,
        });
      }
    },
    [enabled, currentSection, enqueueSignal],
  );

  const trackFieldBlur = useCallback(
    (fieldName: string) => {
      if (!enabled) return;
      const started = fieldFocusStartRef.current[fieldName];
      const durationMs = started ? Date.now() - started : undefined;
      delete fieldFocusStartRef.current[fieldName];

      enqueueSignal("field_blur", currentSection, {
        fieldName,
        durationMs,
        detail:
          durationMs && durationMs >= 8000
            ? `Long dwell (${(durationMs / 1000).toFixed(1)}s) on ${fieldName}`
            : undefined,
      });
    },
    [enabled, currentSection, enqueueSignal],
  );

  const trackValidationError = useCallback(
    (fieldName: string, message?: string) => {
      if (!enabled) return;
      lastActivityRef.current = Date.now();
      enqueueSignal("validation_error", currentSection, {
        fieldName,
        errorCount: 1,
        detail: message ?? `Validation failed on ${fieldName}`,
      });
    },
    [enabled, currentSection, enqueueSignal],
  );

  const flushNow = useCallback(() => {
    if (queueRef.current.length > 0) {
      const batch = queueRef.current.splice(0, 30);
      onFlushRef.current(batch);
    }
  }, []);

  return {
    handleMouseMove,
    handlePointerClick,
    trackFieldFocus,
    trackFieldBlur,
    trackValidationError,
    enqueueSignal,
    flushNow,
  };
}
