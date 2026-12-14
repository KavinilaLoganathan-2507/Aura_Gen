import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { AdaptiveGenerationPayload } from "@auragen/shared";
import { AuraGenProvider } from "@/context/AuraGenContext";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { FinancialApplicationForm } from "@/components/financial-form/FinancialApplicationForm";
import { AdaptiveWizardRenderer } from "@/components/adaptive-ui/AdaptiveWizardRenderer";

// Stub global WebSocket so jsdom does not fail connecting during unit tests
class MockWebSocket {
  static OPEN = 1;
  readyState = 1;
  onopen: (() => void) | null = null;
  onmessage: ((ev: MessageEvent) => void) | null = null;
  onerror: (() => void) | null = null;
  onclose: (() => void) | null = null;
  send = vi.fn();
  close = vi.fn();
}

vi.stubGlobal("WebSocket", MockWebSocket);

describe("Frontend Dashboard, Form & Adaptive Wizard", () => {
  it("renders Financial Dashboard with clearly labeled sample metrics", () => {
    render(
      <AuraGenProvider>
        <DashboardOverview />
      </AuraGenProvider>,
    );

    expect(screen.getByText("Total Balance")).toBeInTheDocument();
    expect(screen.getByText("Monthly Income")).toBeInTheDocument();
    expect(screen.getByText("Monthly Expenses")).toBeInTheDocument();
    expect(screen.getByText("Available Savings")).toBeInTheDocument();
    expect(screen.getByText(/sample financial data/i)).toBeInTheDocument();
  });

  it("validates Personal Information fields and preserves entered values across adaptive wizard", () => {
    const sampleGeneration: AdaptiveGenerationPayload = {
      generationId: "gen-1",
      provider: "mock-langchain-provider",
      latencyMs: 12,
      cached: false,
      isFallback: false,
      generatedAt: Date.now(),
      generatedCodePreview: "<WizardContainer />",
      astReport: {
        valid: true,
        inspectedNodes: 20,
        approvedComponents: ["WizardContainer", "WizardStep", "TextInput"],
        disallowedPatterns: [],
        errors: [],
        warnings: [],
        validatedAt: Date.now(),
      },
      schema: {
        schemaVersion: "1.0",
        mode: "conversational-wizard",
        title: "Guided Personal Assistant",
        subtitle: "Simplified step-by-step view",
        targetSection: "personal",
        detectedIssue: "Simulated validation friction",
        rationale: "Score exceeded threshold",
        componentsUsed: ["WizardContainer", "WizardStep", "TextInput"],
        steps: [
          {
            id: "step-1",
            title: "Personal · Step 1",
            assistantMessage: "Confirm your full name.",
            section: "personal",
            fields: [
              {
                component: "TextInput",
                section: "personal",
                fieldName: "fullName",
                label: "Full Name",
                prompt: "What is your legal full name?",
                inputType: "text",
                required: true,
              },
            ],
          },
        ],
      },
    };

    const Harness = () => {
      const [wizardOpen, setWizardOpen] = React.useState(false);
      return (
        <AuraGenProvider>
          <button type="button" onClick={() => setWizardOpen((v) => !v)}>
            Toggle Mode
          </button>
          {wizardOpen ? (
            <AdaptiveWizardRenderer
              generation={sampleGeneration}
              onReturnToNormal={() => setWizardOpen(false)}
            />
          ) : (
            <FinancialApplicationForm />
          )}
        </AuraGenProvider>
      );
    };

    render(<Harness />);

    // Attempt Next with empty fields -> validation error shown
    fireEvent.click(screen.getByRole("button", { name: /next section/i }));
    expect(
      screen.getByText(/full name must be at least 2 characters/i),
    ).toBeInTheDocument();

    // Enter name in standard form
    const nameInput = screen.getByLabelText(/full name/i) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Kavinila Loganathan" } });
    expect(nameInput.value).toBe("Kavinila Loganathan");

    // Switch to Adaptive Wizard and confirm entered value is preserved
    fireEvent.click(screen.getByRole("button", { name: /toggle mode/i }));
    const wizardInput = screen.getByLabelText(/full name/i) as HTMLInputElement;
    expect(wizardInput.value).toBe("Kavinila Loganathan");

    // Update inside wizard, return to normal form, confirm value persists
    fireEvent.change(wizardInput, { target: { value: "Aarav Sharma" } });
    fireEvent.click(screen.getByRole("button", { name: /return to normal form/i }));
    expect((screen.getByLabelText(/full name/i) as HTMLInputElement).value).toBe(
      "Aarav Sharma",
    );
  });

  it("blocks unapproved component types at the dynamic renderer boundary", () => {
    const unsafeGeneration = {
      generationId: "gen-unsafe",
      provider: "test",
      latencyMs: 1,
      cached: false,
      isFallback: false,
      generatedAt: Date.now(),
      generatedCodePreview: "<ScriptTag />",
      astReport: {
        valid: false,
        inspectedNodes: 2,
        approvedComponents: [],
        disallowedPatterns: ["<ScriptTag>"],
        errors: ["Unapproved component"],
        warnings: [],
        validatedAt: Date.now(),
      },
      schema: {
        schemaVersion: "1.0" as const,
        mode: "conversational-wizard" as const,
        title: "Unsafe Test",
        subtitle: "Test",
        targetSection: "personal" as const,
        detectedIssue: "Test",
        rationale: "Test",
        componentsUsed: ["WizardContainer" as const],
        steps: [
          {
            id: "s1",
            title: "Step 1",
            assistantMessage: "Test",
            section: "personal" as const,
            fields: [
              {
                component: "ScriptTag" as unknown as "TextInput",
                section: "personal" as const,
                fieldName: "fullName",
                label: "Full Name",
                prompt: "Enter name",
                inputType: "text" as const,
                required: true,
              },
            ],
          },
        ],
      },
    };

    render(
      <AuraGenProvider>
        <AdaptiveWizardRenderer
          generation={unsafeGeneration}
          onReturnToNormal={() => {}}
        />
      </AuraGenProvider>,
    );

    expect(
      screen.getByText(/blocked unapproved component: scripttag/i),
    ).toBeInTheDocument();
  });

  it("allows completing all 5 sections of the normal form and renders confirmation", () => {
    render(
      <AuraGenProvider>
        <FinancialApplicationForm />
      </AuraGenProvider>,
    );

    // Section 1: Personal
    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: "Aarav Sharma" },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "aarav@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/phone number/i), {
      target: { value: "+91 98765 43210" },
    });
    fireEvent.change(screen.getByLabelText(/date of birth/i), {
      target: { value: "1995-05-12" },
    });
    fireEvent.change(screen.getByLabelText(/residential address/i), {
      target: { value: "42 Residency Road, Bengaluru" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next section/i }));

    // Section 2: Employment
    fireEvent.change(screen.getByLabelText(/company name/i), {
      target: { value: "Acme FinTech" },
    });
    fireEvent.change(screen.getByLabelText(/job role/i), {
      target: { value: "Engineer" },
    });
    fireEvent.change(screen.getByLabelText(/work experience/i), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next section/i }));

    // Section 3: Income
    fireEvent.change(screen.getByLabelText(/monthly salary/i), {
      target: { value: "50000" },
    });
    fireEvent.change(screen.getByLabelText(/annual income/i), {
      target: { value: "600000" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next section/i }));

    // Section 4: Expenses
    fireEvent.change(screen.getByLabelText(/monthly rent/i), {
      target: { value: "15000" },
    });
    fireEvent.change(screen.getByLabelText(/food & groceries/i), {
      target: { value: "5000" },
    });
    fireEvent.change(screen.getByLabelText(/transportation/i), {
      target: { value: "2000" },
    });
    fireEvent.change(screen.getByLabelText(/utilities/i), {
      target: { value: "1500" },
    });
    fireEvent.click(screen.getByRole("button", { name: /next section/i }));

    // Section 5: Summary & Submit
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /submit application/i }));

    expect(
      screen.getByText(/financial application submitted/i),
    ).toBeInTheDocument();
  });
});
