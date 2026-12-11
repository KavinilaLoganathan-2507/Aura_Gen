import { z } from "zod";
import type { FinancialApplicationData, FinancialSummaryTotals } from "../types/form.js";

const nonNegativeNumericString = (label: string, required = true) =>
  z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!required && val === "") return true;
        if (val === "") return false;
        const parsed = Number(val);
        return Number.isFinite(parsed) && parsed >= 0;
      },
      { message: `${label} must be a valid non-negative number.` },
    );

export const personalInfoSchema = z.object({
  fullName: z.string().trim().min(2, "Full Name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Enter a valid phone number (7–20 digits/symbols)."),
  dateOfBirth: z
    .string()
    .trim()
    .min(1, "Date of Birth is required.")
    .refine((val) => {
      const dob = new Date(val);
      if (Number.isNaN(dob.getTime())) return false;
      const now = new Date();
      const age = now.getFullYear() - dob.getFullYear();
      const hadBirthday =
        now.getMonth() > dob.getMonth() ||
        (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());
      const exactAge = hadBirthday ? age : age - 1;
      return exactAge >= 18 && exactAge <= 110;
    }, "Applicant must be at least 18 years old."),
  residentialAddress: z
    .string()
    .trim()
    .min(8, "Residential Address must be at least 8 characters."),
});

export const employmentInfoSchema = z.object({
  employmentType: z.enum([
    "full-time",
    "part-time",
    "self-employed",
    "freelance",
    "student",
    "unemployed",
  ]),
  companyName: z.string().trim().min(2, "Company Name is required (enter N/A if none)."),
  jobRole: z.string().trim().min(2, "Job Role is required (enter N/A if none)."),
  workExperienceYears: z
    .string()
    .trim()
    .refine((val) => {
      if (val === "") return false;
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 && n <= 70;
    }, "Work Experience must be between 0 and 70 years."),
  employmentStatus: z.enum([
    "active",
    "probation",
    "contract",
    "notice-period",
    "not-applicable",
  ]),
});

export const incomeDetailsSchema = z.object({
  monthlySalary: nonNegativeNumericString("Monthly Salary", true),
  additionalIncome: nonNegativeNumericString("Additional Income", false),
  annualIncome: nonNegativeNumericString("Annual Income", true),
});

export const expenseDetailsSchema = z.object({
  monthlyRent: nonNegativeNumericString("Monthly Rent", true),
  foodExpenses: nonNegativeNumericString("Food Expenses", true),
  transportation: nonNegativeNumericString("Transportation", true),
  utilities: nonNegativeNumericString("Utilities", true),
  otherExpenses: nonNegativeNumericString("Other Expenses", false),
});

export const financialApplicationSchema = z.object({
  personal: personalInfoSchema,
  employment: employmentInfoSchema,
  income: incomeDetailsSchema,
  expenses: expenseDetailsSchema,
  confirmedAccuracy: z.literal(true, {
    errorMap: () => ({ message: "Please confirm that your application details are accurate." }),
  }),
});

export const INITIAL_APPLICATION_DATA: FinancialApplicationData = {
  personal: {
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    residentialAddress: "",
  },
  employment: {
    employmentType: "full-time",
    companyName: "",
    jobRole: "",
    workExperienceYears: "",
    employmentStatus: "active",
  },
  income: {
    monthlySalary: "",
    additionalIncome: "0",
    annualIncome: "",
  },
  expenses: {
    monthlyRent: "",
    foodExpenses: "",
    transportation: "",
    utilities: "",
    otherExpenses: "0",
  },
  confirmedAccuracy: false,
};

export function toNumericValue(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9.-]/g, "");
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function calculateFinancialSummary(
  data: Pick<FinancialApplicationData, "income" | "expenses">,
): FinancialSummaryTotals {
  const monthlySalary = toNumericValue(data.income.monthlySalary);
  const additionalIncome = toNumericValue(data.income.additionalIncome);
  const totalMonthlyIncome = monthlySalary + additionalIncome;

  const totalMonthlyExpenses =
    toNumericValue(data.expenses.monthlyRent) +
    toNumericValue(data.expenses.foodExpenses) +
    toNumericValue(data.expenses.transportation) +
    toNumericValue(data.expenses.utilities) +
    toNumericValue(data.expenses.otherExpenses);

  const remainingBalance = totalMonthlyIncome - totalMonthlyExpenses;
  const savingsRatePercent =
    totalMonthlyIncome > 0
      ? Math.round((remainingBalance / totalMonthlyIncome) * 100)
      : 0;

  return {
    totalMonthlyIncome,
    totalMonthlyExpenses,
    remainingBalance,
    savingsRatePercent,
  };
}
