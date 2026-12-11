import { describe, expect, it } from "vitest";
import { CognitiveFrictionEngine } from "../services/cognitiveFriction.js";

describe("CognitiveFrictionEngine", () => {
  it("increases Cognitive Load Score on rage clicks and validation errors", () => {
    const engine = new CognitiveFrictionEngine();
    const now = Date.now();

    const metrics = engine.ingestTelemetry({
      sessionId: "sess-1",
      currentSection: "income",
      filledFields: ["personal.fullName"],
      errorFields: ["income.monthlySalary", "income.annualIncome"],
      signals: [
        {
          id: "s1",
          type: "rage_click",
          section: "income",
          fieldName: "monthlySalary",
          timestamp: now,
          clickCount: 4,
        },
        {
          id: "s2",
          type: "rage_click",
          section: "income",
          fieldName: "monthlySalary",
          timestamp: now,
          clickCount: 3,
        },
        {
          id: "s3",
          type: "validation_error",
          section: "income",
          fieldName: "monthlySalary",
          timestamp: now,
          errorCount: 2,
        },
        {
          id: "s4",
          type: "hesitation",
          section: "income",
          fieldName: "annualIncome",
          timestamp: now,
          durationMs: 7000,
        },
      ],
    });

    expect(metrics.score).toBeGreaterThanOrEqual(70);
    expect(metrics.level).toBe("high");
    expect(metrics.difficultSection).toBe("income");
    expect(metrics.difficultField).toBe("monthlySalary");
    expect(metrics.adaptiveRecommended).toBe(true);
  });

  it("supports simulation mode and session reset", () => {
    const engine = new CognitiveFrictionEngine();

    const mod = engine.simulateLevel("sess-sim", "moderate", "expenses");
    expect(mod.score).toBe(54);
    expect(mod.level).toBe("moderate");
    expect(mod.difficultSection).toBe("expenses");

    const reset = engine.resetSession("sess-sim");
    expect(reset.score).toBe(0);
    expect(reset.level).toBe("low");
    expect(reset.eventCount).toBe(0);
  });
});
