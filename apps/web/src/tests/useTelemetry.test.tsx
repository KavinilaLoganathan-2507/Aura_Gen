import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useTelemetry } from "@/hooks/useTelemetry";

describe("useTelemetry hook", () => {
  it("batches signals and detects rage clicks, validation errors, and section switches", () => {
    vi.useFakeTimers();
    const onFlushBatch = vi.fn();

    const { result, rerender } = renderHook(
      ({ section }: { section: "personal" | "income" }) =>
        useTelemetry({
          enabled: true,
          currentSection: section,
          onFlushBatch,
        }),
      { initialProps: { section: "personal" } },
    );

    // 3 rapid clicks -> rage_click
    act(() => {
      result.current.handlePointerClick("field-fullName", "fullName");
      result.current.handlePointerClick("field-fullName", "fullName");
      result.current.handlePointerClick("field-fullName", "fullName");
      result.current.trackValidationError("fullName", "Invalid name");
    });

    // Section switch
    rerender({ section: "income" });

    // Advance past flush interval (900ms)
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onFlushBatch).toHaveBeenCalled();
    const allSignals = onFlushBatch.mock.calls.flatMap((c) => c[0]);
    expect(allSignals.some((s: { type: string }) => s.type === "rage_click")).toBe(true);
    expect(allSignals.some((s: { type: string }) => s.type === "validation_error")).toBe(true);
    expect(allSignals.some((s: { type: string }) => s.type === "section_switch")).toBe(true);

    vi.useRealTimers();
  });
});
