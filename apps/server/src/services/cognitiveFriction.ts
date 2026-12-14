import {
  COGNITIVE_THRESHOLDS,
  TELEMETRY_WEIGHTS,
  classifyCognitiveLoad,
  type CognitiveLoadLevel,
  type CognitiveLoadMetrics,
  type FormSectionId,
  type FrictionBreakdown,
  type TelemetrySignal,
  type TelemetryUpdatePayload,
} from "@auragen/shared";

interface SessionTelemetryState {
  sessionId: string;
  signals: TelemetrySignal[];
  totalEventCount: number;
  sectionFriction: Record<FormSectionId, number>;
  fieldFriction: Record<string, number>;
  lastSection: FormSectionId | null;
  lastAdaptiveTriggeredAt: number;
  forcedSimulationScore: number | null;
}

const MAX_RETAINED_SIGNALS = 60;
const SIGNAL_WINDOW_MS = 120_000;

function createEmptyBreakdown(): FrictionBreakdown {
  return {
    rageClicks: 0,
    validationErrors: 0,
    hesitationMs: 0,
    repeatedAttempts: 0,
    backAndForthSwitches: 0,
    highVelocityBursts: 0,
    longFieldDwellCount: 0,
  };
}

function createEmptySectionFriction(): Record<FormSectionId, number> {
  return {
    personal: 0,
    employment: 0,
    income: 0,
    expenses: 0,
    summary: 0,
  };
}

export class CognitiveFrictionEngine {
  private sessions = new Map<string, SessionTelemetryState>();

  private getOrCreateSession(sessionId: string): SessionTelemetryState {
    let state = this.sessions.get(sessionId);
    if (!state) {
      state = {
        sessionId,
        signals: [],
        totalEventCount: 0,
        sectionFriction: createEmptySectionFriction(),
        fieldFriction: {},
        lastSection: null,
        lastAdaptiveTriggeredAt: 0,
        forcedSimulationScore: null,
      };
      this.sessions.set(sessionId, state);
    }
    return state;
  }

  public ingestTelemetry(payload: TelemetryUpdatePayload): CognitiveLoadMetrics {
    const state = this.getOrCreateSession(payload.sessionId);
    const now = Date.now();

    // Clear simulation override when real user signals arrive only if explicitly reset;
    // keep normal scoring additive on real signals.
    if (payload.signals.length > 0 && state.forcedSimulationScore !== null) {
      state.forcedSimulationScore = null;
    }

    for (const signal of payload.signals) {
      state.signals.push(signal);
      state.totalEventCount += 1;
      const weight = this.signalFrictionWeight(signal);
      state.sectionFriction[signal.section] =
        (state.sectionFriction[signal.section] ?? 0) + weight;

      if (signal.fieldName) {
        state.fieldFriction[signal.fieldName] =
          (state.fieldFriction[signal.fieldName] ?? 0) + weight;
      }
      state.lastSection = signal.section;
    }

    // Prune stale signals beyond rolling window and cap buffer size
    state.signals = state.signals
      .filter((s) => now - s.timestamp <= SIGNAL_WINDOW_MS)
      .slice(-MAX_RETAINED_SIGNALS);

    return this.computeMetrics(state, payload.currentSection, payload.errorFields.length);
  }

  public simulateLevel(
    sessionId: string,
    level: CognitiveLoadLevel,
    section: FormSectionId = "income",
  ): CognitiveLoadMetrics {
    const state = this.getOrCreateSession(sessionId);
    const targetScore = level === "high" ? 84 : level === "moderate" ? 54 : 18;
    state.forcedSimulationScore = targetScore;
    state.sectionFriction[section] =
      (state.sectionFriction[section] ?? 0) + (level === "high" ? 60 : level === "moderate" ? 30 : 5);

    const syntheticSignal: TelemetrySignal = {
      id: `sim-${Date.now()}`,
      type:
        level === "high"
          ? "rage_click"
          : level === "moderate"
            ? "hesitation"
            : "field_focus",
      section,
      fieldName: section === "income" ? "monthlySalary" : undefined,
      timestamp: Date.now(),
      durationMs: level === "moderate" ? 6500 : undefined,
      clickCount: level === "high" ? 4 : 1,
      detail: `Simulated ${level} friction state`,
    };

    state.signals.push(syntheticSignal);
    state.signals = state.signals.slice(-MAX_RETAINED_SIGNALS);
    state.totalEventCount += 1;

    return this.computeMetrics(state, section, level === "high" ? 2 : 0);
  }

  public getMetrics(
    sessionId: string,
    fallbackSection: FormSectionId = "personal",
  ): CognitiveLoadMetrics {
    const state = this.getOrCreateSession(sessionId);
    return this.computeMetrics(state, state.lastSection ?? fallbackSection, 0);
  }

  public markAdaptiveTriggered(sessionId: string): void {
    const state = this.getOrCreateSession(sessionId);
    state.lastAdaptiveTriggeredAt = Date.now();
  }

  public canAutoTrigger(sessionId: string, cooldownMs: number): boolean {
    const state = this.getOrCreateSession(sessionId);
    return Date.now() - state.lastAdaptiveTriggeredAt >= cooldownMs;
  }

  public resetSession(sessionId: string): CognitiveLoadMetrics {
    this.sessions.delete(sessionId);
    const fresh = this.getOrCreateSession(sessionId);
    return this.computeMetrics(fresh, "personal", 0);
  }

  private signalFrictionWeight(signal: TelemetrySignal): number {
    switch (signal.type) {
      case "rage_click":
        return TELEMETRY_WEIGHTS.rageClick;
      case "validation_error":
        return TELEMETRY_WEIGHTS.validationError;
      case "repeated_attempt":
        return TELEMETRY_WEIGHTS.repeatedAttempt;
      case "section_switch":
        return TELEMETRY_WEIGHTS.backAndForthSwitch;
      case "hesitation": {
        const seconds = Math.min((signal.durationMs ?? 0) / 1000, 15);
        return Math.round(seconds * TELEMETRY_WEIGHTS.hesitationPerSecond);
      }
      case "field_blur":
        return (signal.durationMs ?? 0) >= 8000 ? TELEMETRY_WEIGHTS.longFieldDwell : 0;
      case "mouse_move":
        return (signal.velocity ?? 0) >= 1800 ? TELEMETRY_WEIGHTS.highVelocityBurst : 0;
      default:
        return 0;
    }
  }

  private computeMetrics(
    state: SessionTelemetryState,
    currentSection: FormSectionId,
    activeErrorCount: number,
  ): CognitiveLoadMetrics {
    const breakdown = createEmptyBreakdown();
    const now = Date.now();
    let rawScore = 0;

    for (const signal of state.signals) {
      const ageMs = Math.max(0, now - signal.timestamp);
      const recencyFactor = ageMs < 30_000 ? 1 : ageMs < 60_000 ? 0.75 : 0.45;
      const weight = this.signalFrictionWeight(signal) * recencyFactor;
      rawScore += weight;

      switch (signal.type) {
        case "rage_click":
          breakdown.rageClicks += 1;
          break;
        case "validation_error":
          breakdown.validationErrors += 1;
          break;
        case "hesitation":
          breakdown.hesitationMs += signal.durationMs ?? 0;
          break;
        case "repeated_attempt":
          breakdown.repeatedAttempts += 1;
          break;
        case "section_switch":
          breakdown.backAndForthSwitches += 1;
          break;
        case "mouse_move":
          if ((signal.velocity ?? 0) >= 1800) breakdown.highVelocityBursts += 1;
          break;
        case "field_blur":
          if ((signal.durationMs ?? 0) >= 8000) breakdown.longFieldDwellCount += 1;
          break;
        default:
          break;
      }
    }

    rawScore += activeErrorCount * 6;

    const score =
      state.forcedSimulationScore !== null
        ? state.forcedSimulationScore
        : Math.min(COGNITIVE_THRESHOLDS.maxScore, Math.round(rawScore));

    const level = classifyCognitiveLoad(score);

    let difficultSection: FormSectionId | null = null;
    let maxSectionScore = 0;
    (Object.entries(state.sectionFriction) as [FormSectionId, number][]).forEach(
      ([section, val]) => {
        if (val > maxSectionScore) {
          maxSectionScore = val;
          difficultSection = section;
        }
      },
    );
    if (!difficultSection && score > 0) {
      difficultSection = currentSection;
    }

    let difficultField: string | null = null;
    let maxFieldScore = 0;
    for (const [field, val] of Object.entries(state.fieldFriction)) {
      if (val > maxFieldScore) {
        maxFieldScore = val;
        difficultField = field;
      }
    }

    return {
      sessionId: state.sessionId,
      score,
      level,
      difficultSection,
      difficultField,
      eventCount: state.totalEventCount,
      breakdown,
      recentSignals: state.signals.slice(-12).reverse(),
      adaptiveRecommended: score >= COGNITIVE_THRESHOLDS.highMin,
      updatedAt: now,
    };
  }
}
