import { describe, expect, it } from "vitest";
import { validateAdaptiveCodeAST } from "../ast/astValidator.js";

describe("AST Security Validator", () => {
  it("approves valid JSX using only components from the Approved Component Registry", () => {
    const safeCode = `
      export function AdaptiveWizardView() {
        return (
          <WizardContainer title="Income Helper">
            <WizardStep id="step-1" title="Salary">
              <QuestionPrompt message="What is your monthly salary?" />
              <CurrencyInput name="monthlySalary" label="Monthly Salary" required={true} />
            </WizardStep>
            <ActionRow />
          </WizardContainer>
        );
      }
    `;

    const result = validateAdaptiveCodeAST(safeCode);
    expect(result.report.valid).toBe(true);
    expect(result.report.errors).toHaveLength(0);
    expect(result.report.approvedComponents).toContain("WizardContainer");
    expect(result.report.approvedComponents).toContain("CurrencyInput");
    expect(result.sanitizedCode).toBeTruthy();
  });

  it("rejects eval, new Function, imports, DOM access, and unapproved components", () => {
    const maliciousCases = [
      `import fs from "node:fs"; export const X = () => <WizardContainer />;`,
      `export const X = () => { eval("alert(1)"); return <WizardContainer />; };`,
      `export const X = () => { const fn = new Function("return 1"); return <WizardContainer />; };`,
      `export const X = () => <WizardContainer data={window.localStorage.getItem("k")} />;`,
      `export const X = () => <WizardContainer><script>alert(1)</script></WizardContainer>;`,
      `export const X = () => <WizardContainer><HelperBanner dangerouslySetInnerHTML={{ __html: "<img onerror=alert(1) />" }} /></WizardContainer>;`,
    ];

    for (const badCode of maliciousCases) {
      const result = validateAdaptiveCodeAST(badCode);
      expect(result.report.valid).toBe(false);
      expect(result.report.errors.length).toBeGreaterThan(0);
      expect(result.sanitizedCode).toBeNull();
    }
  });
});
