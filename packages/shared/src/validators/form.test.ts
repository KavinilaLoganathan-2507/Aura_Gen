import { describe, expect, it } from "vitest";
import {
  calculateFinancialSummary,
  classifyCognitiveLoad,
  personalInfoSchema,
} from "../index.js";

describe("Shared validators & cognitive helpers", () => {
  it("classifies cognitive load scores using 0-39 / 40-69 / 70-100 thresholds", () => {
    expect(classifyCognitiveLoad(0)).toBe("low");
    expect(classifyCognitiveLoad(39)).toBe("low");
    expect(classifyCognitiveLoad(40)).toBe("moderate");
    expect(classifyCognitiveLoad(69)).toBe("moderate");
    expect(classifyCognitiveLoad(70)).toBe("high");
    expect(classifyCognitiveLoad(100)).toBe("high");
  });

  it("calculates monthly income, expenses, remaining balance, and savings rate", () => {
    const totals = calculateFinancialSummary({
      income: {
        monthlySalary: "45000",
        additionalIncome: "5000",
        annualIncome: "600000",
      },
      expenses: {
        monthlyRent: "12000",
        foodExpenses: "4000",
        transportation: "1500",
        utilities: "1500",
        otherExpenses: "1000",
      },
    });

    expect(totals.totalMonthlyIncome).toBe(50000);
    expect(totals.totalMonthlyExpenses).toBe(20000);
    expect(totals.remainingBalance).toBe(30000);
    expect(totals.savingsRatePercent).toBe(60);
  });

  it("validates adult personal information and rejects underage applicants", () => {
    const valid = personalInfoSchema.safeParse({
      fullName: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "+91 98765 43210",
      dateOfBirth: "1995-05-12",
      residentialAddress: "42 Residency Road, Bengaluru",
    });
    expect(valid.success).toBe(true);

    const underage = personalInfoSchema.safeParse({
      fullName: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "+91 98765 43210",
      dateOfBirth: "2018-05-12",
      residentialAddress: "42 Residency Road, Bengaluru",
    });
    expect(underage.success).toBe(false);
  });
});
