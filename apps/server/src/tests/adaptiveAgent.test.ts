import { describe, expect, it } from "vitest";
import { AdaptiveUIAgent } from "../agents/adaptiveUiAgent.js";
import type { AdaptiveLLMProvider } from "../agents/llmProvider.js";
import { config } from "../config/env.js";
import { CognitiveFrictionEngine } from "../services/cognitiveFriction.js";

describe("AdaptiveUIAgent (Mock, Caching & Fallback)", () => {
  it("generates a validated AdaptiveUISchema and caches subsequent matching requests", async () => {
    const engine = new CognitiveFrictionEngine();
    const metrics = engine.simulateLevel("sess-agent", "high", "income");
    const agent = new AdaptiveUIAgent({ ...config, llmProvider: "mock" });

    const first = await agent.generateAdaptiveUI({
      targetSection: "income",
      metrics,
      completedSections: ["personal", "employment"],
      errorFields: ["monthlySalary"],
      filledFieldCount: 10,
    });

    expect(first.isFallback).toBe(false);
    expect(first.astReport.valid).toBe(true);
    expect(first.schema.mode).toBe("conversational-wizard");
    expect(first.schema.steps.length).toBeGreaterThan(0);
    expect(first.cached).toBe(false);

    const second = await agent.generateAdaptiveUI({
      targetSection: "income",
      metrics,
      completedSections: ["personal", "employment"],
      errorFields: ["monthlySalary"],
      filledFieldCount: 10,
    });

    expect(second.cached).toBe(true);
  });

  it("falls back gracefully when the LLM provider throws or returns invalid JSON", async () => {
    const brokenProvider: AdaptiveLLMProvider = {
      name: "broken-provider",
      async generate() {
        return { rawJsonText: "not valid json {{{", providerLabel: "broken-provider" };
      },
    };

    const engine = new CognitiveFrictionEngine();
    const metrics = engine.simulateLevel("sess-broken", "high", "expenses");
    const agent = new AdaptiveUIAgent(config, brokenProvider);

    const result = await agent.generateAdaptiveUI({
      targetSection: "expenses",
      metrics,
      completedSections: ["personal"],
      errorFields: ["monthlyRent"],
      filledFieldCount: 5,
    });

    expect(result.isFallback).toBe(true);
    expect(result.provider).toBe("verified-fallback");
    expect(result.astReport.valid).toBe(true);
    expect(result.schema.steps.length).toBeGreaterThan(0);
  });
});
