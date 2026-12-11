export type FormSectionId =
  | "personal"
  | "employment"
  | "income"
  | "expenses"
  | "summary";

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  residentialAddress: string;
}

export interface EmploymentInfo {
  employmentType: "full-time" | "part-time" | "self-employed" | "freelance" | "student" | "unemployed";
  companyName: string;
  jobRole: string;
  workExperienceYears: string;
  employmentStatus: "active" | "probation" | "contract" | "notice-period" | "not-applicable";
}

export interface IncomeDetails {
  monthlySalary: string;
  additionalIncome: string;
  annualIncome: string;
}

export interface ExpenseDetails {
  monthlyRent: string;
  foodExpenses: string;
  transportation: string;
  utilities: string;
  otherExpenses: string;
}

export interface FinancialApplicationData {
  personal: PersonalInfo;
  employment: EmploymentInfo;
  income: IncomeDetails;
  expenses: ExpenseDetails;
  confirmedAccuracy: boolean;
}

export type FormFieldType = "text" | "email" | "tel" | "date" | "number" | "currency" | "select" | "textarea";

export interface FormFieldOption {
  label: string;
  value: string;
}

export interface FormFieldMeta {
  key: string;
  section: FormSectionId;
  name: string;
  label: string;
  type: FormFieldType;
  placeholder: string;
  helpText: string;
  required: boolean;
  options?: FormFieldOption[];
}

export interface FinancialSummaryTotals {
  totalMonthlyIncome: number;
  totalMonthlyExpenses: number;
  remainingBalance: number;
  savingsRatePercent: number;
}
