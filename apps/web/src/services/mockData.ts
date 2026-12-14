export interface SampleTransaction {
  id: string;
  date: string;
  merchant: string;
  category: "Housing" | "Groceries" | "Salary" | "Utilities" | "Transport" | "Savings";
  type: "credit" | "debit";
  amount: number;
  status: "Completed" | "Pending";
}

export interface MonthlyCashflowPoint {
  month: string;
  income: number;
  expenses: number;
}

export const SAMPLE_DASHBOARD_METRICS = {
  totalBalance: 485200,
  monthlyIncome: 72000,
  monthlyExpenses: 31400,
  availableSavings: 40600,
  savingsTarget: 50000,
} as const;

export const SAMPLE_MONTHLY_CASHFLOW: MonthlyCashflowPoint[] = [
  { month: "Jul", income: 68000, expenses: 33200 },
  { month: "Aug", income: 68000, expenses: 31900 },
  { month: "Sep", income: 70000, expenses: 34500 },
  { month: "Oct", income: 72000, expenses: 30100 },
  { month: "Nov", income: 72000, expenses: 31400 },
];

export const SAMPLE_TRANSACTIONS: SampleTransaction[] = [
  {
    id: "TXN-8901",
    date: "2026-11-28",
    merchant: "Acme FinTech Payroll (Sample)",
    category: "Salary",
    type: "credit",
    amount: 72000,
    status: "Completed",
  },
  {
    id: "TXN-8902",
    date: "2026-11-25",
    merchant: "Greenview Residency Rent (Sample)",
    category: "Housing",
    type: "debit",
    amount: 14500,
    status: "Completed",
  },
  {
    id: "TXN-8903",
    date: "2026-11-22",
    merchant: "FreshMart Supermarket (Sample)",
    category: "Groceries",
    type: "debit",
    amount: 4850,
    status: "Completed",
  },
  {
    id: "TXN-8904",
    date: "2026-11-19",
    merchant: "Metro Transit & Fuel (Sample)",
    category: "Transport",
    type: "debit",
    amount: 2650,
    status: "Completed",
  },
  {
    id: "TXN-8905",
    date: "2026-11-15",
    merchant: "BESCOM & Fiber Broadband (Sample)",
    category: "Utilities",
    type: "debit",
    amount: 2400,
    status: "Completed",
  },
  {
    id: "TXN-8906",
    date: "2026-11-10",
    merchant: "Auto-Sweep Reserve Fund (Sample)",
    category: "Savings",
    type: "debit",
    amount: 7000,
    status: "Pending",
  },
];

export function formatINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}
