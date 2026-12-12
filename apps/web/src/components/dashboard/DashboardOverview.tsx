"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  CreditCard,
  PiggyBank,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  FORM_SECTION_LABELS,
  FORM_SECTION_ORDER,
  calculateFinancialSummary,
} from "@auragen/shared";
import { useAuraGen } from "@/context/AuraGenContext";
import {
  SAMPLE_DASHBOARD_METRICS,
  SAMPLE_MONTHLY_CASHFLOW,
  SAMPLE_TRANSACTIONS,
  formatINR,
} from "@/services/mockData";

export function DashboardOverview() {
  const {
    formData,
    completedSections,
    applicationSubmitted,
    cognitiveMetrics,
    adaptiveStatus,
    adaptiveMode,
    wsStatus,
    notifications,
  } = useAuraGen();

  const liveAppTotals = calculateFinancialSummary(formData);
  const completionPct = Math.round((completedSections.length / 5) * 100);
  const maxCashflow = Math.max(
    ...SAMPLE_MONTHLY_CASHFLOW.map((p) => Math.max(p.income, p.expenses)),
  );

  const cards = [
    {
      label: "Total Balance",
      value: formatINR(SAMPLE_DASHBOARD_METRICS.totalBalance),
      note: "Sample checking & reserve balance",
      icon: Wallet,
      iconBg: "bg-blue-50 text-blue-800 border-blue-100",
      trend: "+4.2% vs last month",
      trendColor: "text-teal-700 bg-teal-50 border-teal-100",
    },
    {
      label: "Monthly Income",
      value: formatINR(
        liveAppTotals.totalMonthlyIncome > 0
          ? liveAppTotals.totalMonthlyIncome
          : SAMPLE_DASHBOARD_METRICS.monthlyIncome,
      ),
      note:
        liveAppTotals.totalMonthlyIncome > 0
          ? "Synced from your application form"
          : "Sample monthly payroll",
      icon: TrendingUp,
      iconBg: "bg-teal-50 text-teal-800 border-teal-100",
      trend: "Steady inflow",
      trendColor: "text-teal-700 bg-teal-50 border-teal-100",
    },
    {
      label: "Monthly Expenses",
      value: formatINR(
        liveAppTotals.totalMonthlyExpenses > 0
          ? liveAppTotals.totalMonthlyExpenses
          : SAMPLE_DASHBOARD_METRICS.monthlyExpenses,
      ),
      note:
        liveAppTotals.totalMonthlyExpenses > 0
          ? "Synced from your application form"
          : "Sample monthly expenses",
      icon: CreditCard,
      iconBg: "bg-slate-100 text-slate-700 border-slate-200",
      trend: "-3.1% vs Oct",
      trendColor: "text-slate-700 bg-slate-100 border-slate-200",
    },
    {
      label: "Available Savings",
      value: formatINR(
        liveAppTotals.totalMonthlyIncome > 0
          ? Math.max(0, liveAppTotals.remainingBalance)
          : SAMPLE_DASHBOARD_METRICS.availableSavings,
      ),
      note: `Target: ${formatINR(SAMPLE_DASHBOARD_METRICS.savingsTarget)}/mo`,
      icon: PiggyBank,
      iconBg: "bg-indigo-50 text-indigo-800 border-indigo-100",
      trend: "56% savings ratio",
      trendColor: "text-teal-700 bg-teal-50 border-teal-100",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Sample data disclaimer & quick action */}
      <div className="ag-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3.5">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <span className="rounded-md bg-[#0b192c] px-2.5 py-0.5 font-semibold text-white tracking-tight">
            Prototype Demo
          </span>
          <span>
            Dashboard metrics below use clearly labeled{" "}
            <strong className="text-[#0b1526]">sample financial data</strong> for local demonstration.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/application"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-800 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-900 shadow-xs transition-colors"
          >
            Open Financial Form
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/demo"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            Run Friction Demo
          </Link>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="ag-card-interactive p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {card.label}
                </span>
                <div className={`rounded-lg p-2 border ${card.iconBg}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-semibold tracking-tight text-[#0b1526] tabular-nums">
                {card.value}
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-500 truncate">{card.note}</span>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums ${card.trendColor}`}
                >
                  {card.trend}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle grid: Cashflow + Adaptive/Cognitive Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income and Expense Overview */}
        <div className="lg:col-span-2 ag-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0b1526]">
                Income &amp; Expense Overview
              </h2>
              <p className="text-xs text-slate-500">
                Sample 5-month cashflow comparison (INR)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-800" />
                Income
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" />
                Expenses
              </span>
            </div>
          </div>

          <div className="relative mt-6 grid grid-cols-5 gap-3 items-end h-44 pt-4">
            <div className="pointer-events-none absolute inset-x-0 top-4 bottom-6 flex flex-col justify-between">
              <div className="border-b border-dashed border-slate-100" />
              <div className="border-b border-dashed border-slate-100" />
              <div className="border-b border-slate-200/80" />
            </div>
            {SAMPLE_MONTHLY_CASHFLOW.map((item) => {
              const incHeight = Math.round((item.income / maxCashflow) * 100);
              const expHeight = Math.round((item.expenses / maxCashflow) * 100);
              return (
                <div
                  key={item.month}
                  className="relative z-10 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <div className="flex items-end gap-1.5 h-32 w-full justify-center">
                    <div
                      className="w-5 rounded-t-md bg-gradient-to-t from-blue-900 to-blue-700 transition-all hover:opacity-90"
                      style={{ height: `${incHeight}%` }}
                      title={`Income: ${formatINR(item.income)}`}
                    />
                    <div
                      className="w-5 rounded-t-md bg-slate-300 transition-all hover:bg-slate-400"
                      style={{ height: `${expHeight}%` }}
                      title={`Expenses: ${formatINR(item.expenses)}`}
                    />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Financial Summary Strip */}
          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-xs">
            <div className="rounded-lg bg-slate-50/80 px-3 py-2 border border-slate-100">
              <div className="text-slate-500">Avg Monthly Surplus</div>
              <div className="mt-0.5 font-semibold text-[#0b1526] tabular-nums">
                {formatINR(38040)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50/80 px-3 py-2 border border-slate-100">
              <div className="text-slate-500">Expense-to-Income</div>
              <div className="mt-0.5 font-semibold text-[#0b1526] tabular-nums">
                43.6%
              </div>
            </div>
            <div className="rounded-lg bg-teal-50/60 px-3 py-2 border border-teal-100">
              <div className="text-teal-800/80">Emergency Buffer</div>
              <div className="mt-0.5 font-semibold text-teal-800 tabular-nums">
                6.1 Months
              </div>
            </div>
          </div>
        </div>

        {/* Cognitive Load, Adaptive UI Status & AI Assistant Activity */}
        <div className="space-y-4">
          <div className="ag-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-md bg-blue-50 p-1.5 text-blue-800 border border-blue-100">
                  <Activity className="h-3.5 w-3.5" />
                </div>
                <h2 className="text-sm font-semibold text-[#0b1526]">
                  Cognitive Load Monitor
                </h2>
              </div>
              <Link
                href="/monitor"
                className="text-xs font-medium text-blue-800 hover:text-blue-900 hover:underline"
              >
                Inspect
              </Link>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <div className="tabular-nums">
                <span className="text-3xl font-semibold text-[#0b1526]">
                  {cognitiveMetrics.score}
                </span>
                <span className="text-xs text-slate-400"> / 100</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                  cognitiveMetrics.level === "high"
                    ? "bg-rose-50 text-rose-800 border border-rose-200"
                    : cognitiveMetrics.level === "moderate"
                      ? "bg-amber-50 text-amber-800 border border-amber-200"
                      : "bg-teal-50 text-teal-800 border border-teal-200"
                }`}
              >
                {cognitiveMetrics.level} friction
              </span>
            </div>
            <p className="mt-2.5 text-[11px] text-slate-500 leading-relaxed">
              Heuristic interaction estimate from clicks, hesitation &amp; validation signals.
            </p>
          </div>

          <div className="ag-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-md bg-teal-50 p-1.5 text-teal-800 border border-teal-100">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <span className="text-sm font-semibold text-[#0b1526]">
                  Adaptive UI Status
                </span>
              </div>
              <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700">
                {adaptiveMode ? "Wizard Active" : adaptiveStatus}
              </span>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-3">
              <Bot className="h-4 w-4 text-blue-800 shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-medium text-[#0b1526]">
                  AI Assistant Activity ({wsStatus})
                </div>
                <div className="mt-0.5 text-slate-500">
                  {notifications[0]?.detail ?? "Standing by for interaction telemetry."}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom grid: Application Completion Status + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="ag-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#0b1526]">
              Application Completion
            </h2>
            <span className="text-xs font-semibold text-blue-800 tabular-nums">
              {applicationSubmitted ? "100%" : `${completionPct}%`}
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-800 to-teal-600 transition-all duration-300"
              style={{ width: `${applicationSubmitted ? 100 : completionPct}%` }}
            />
          </div>
          <ul className="mt-4 space-y-2.5">
            {FORM_SECTION_ORDER.map((sec) => {
              const done = applicationSubmitted || completedSections.includes(sec);
              return (
                <li
                  key={sec}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-slate-700">
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        done ? "text-teal-600" : "text-slate-300"
                      }`}
                    />
                    {FORM_SECTION_LABELS[sec]}
                  </span>
                  <span
                    className={
                      done
                        ? "text-teal-700 font-medium"
                        : "text-slate-400"
                    }
                  >
                    {done ? "Complete" : "Pending"}
                  </span>
                </li>
              );
            })}
          </ul>
          <Link
            href="/application"
            className="mt-4 block w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 text-center text-xs font-medium text-[#0b1526] hover:bg-slate-100 transition-colors"
          >
            {applicationSubmitted ? "View Submitted Application" : "Continue Application"}
          </Link>
        </div>

        <div className="lg:col-span-2 ag-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#0b1526]">
                Recent Transactions
              </h2>
              <p className="text-xs text-slate-500">
                Sample activity ledger (non-production mock data)
              </p>
            </div>
            <Link
              href="/transactions"
              className="text-xs font-medium text-blue-800 hover:text-blue-900 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="pb-2.5 font-semibold">Merchant</th>
                  <th className="pb-2.5 font-semibold">Category</th>
                  <th className="pb-2.5 font-semibold">Date</th>
                  <th className="pb-2.5 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_TRANSACTIONS.slice(0, 5).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 font-medium text-[#0b1526]">
                      <span className="inline-flex items-center gap-1.5">
                        {tx.type === "credit" ? (
                          <ArrowDownRight className="h-3.5 w-3.5 text-teal-600" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                        )}
                        {tx.merchant}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-600">{tx.category}</td>
                    <td className="py-2.5 text-slate-500 tabular-nums">{tx.date}</td>
                    <td
                      className={`py-2.5 text-right font-semibold tabular-nums ${
                        tx.type === "credit" ? "text-teal-700" : "text-[#0b1526]"
                      }`}
                    >
                      {tx.type === "credit" ? "+" : "-"}
                      {formatINR(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
