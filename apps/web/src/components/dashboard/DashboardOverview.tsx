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
      trend: "+4.2% vs last month",
      positive: true,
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
      trend: "Steady inflow",
      positive: true,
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
      trend: "-3.1% vs Oct",
      positive: true,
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
      trend: "56% savings ratio",
      positive: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Sample data disclaimer & quick action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <span className="rounded-md bg-blue-50 px-2 py-0.5 font-medium text-blue-700 border border-blue-100">
            Prototype Demo
          </span>
          <span>
            Dashboard metrics below use clearly labeled <strong>sample financial data</strong> for local demonstration.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/application"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Open Financial Form
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/demo"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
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
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {card.label}
                </span>
                <div className="rounded-lg bg-slate-50 p-2 text-slate-600 border border-slate-100">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                {card.value}
              </div>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className="text-slate-500">{card.note}</span>
                <span className="font-medium text-emerald-700">{card.trend}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle grid: Cashflow + Adaptive/Cognitive Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income and Expense Overview */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Income &amp; Expense Overview
              </h2>
              <p className="text-xs text-slate-500">
                Sample 5-month cashflow comparison (INR)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" />
                Income
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" />
                Expenses
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-5 gap-3 items-end h-44 pt-4">
            {SAMPLE_MONTHLY_CASHFLOW.map((item) => {
              const incHeight = Math.round((item.income / maxCashflow) * 100);
              const expHeight = Math.round((item.expenses / maxCashflow) * 100);
              return (
                <div key={item.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="flex items-end gap-1.5 h-32 w-full justify-center">
                    <div
                      className="w-5 rounded-t-md bg-blue-600 transition-all"
                      style={{ height: `${incHeight}%` }}
                      title={`Income: ${formatINR(item.income)}`}
                    />
                    <div
                      className="w-5 rounded-t-md bg-slate-300 transition-all"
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
            <div>
              <div className="text-slate-500">Avg Monthly Surplus</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {formatINR(38040)}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Expense-to-Income</div>
              <div className="mt-0.5 font-semibold text-slate-900">43.6%</div>
            </div>
            <div>
              <div className="text-slate-500">Emergency Buffer</div>
              <div className="mt-0.5 font-semibold text-slate-900">6.1 Months</div>
            </div>
          </div>
        </div>

        {/* Cognitive Load, Adaptive UI Status & AI Assistant Activity */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Cognitive Load Monitor
                </h2>
              </div>
              <Link
                href="/monitor"
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Inspect
              </Link>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-semibold text-slate-900">
                  {cognitiveMetrics.score}
                </span>
                <span className="text-xs text-slate-500"> / 100</span>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                  cognitiveMetrics.level === "high"
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : cognitiveMetrics.level === "moderate"
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {cognitiveMetrics.level} friction
              </span>
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              Heuristic interaction estimate from clicks, hesitation &amp; validation signals.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-semibold text-slate-900">
                  Adaptive UI Status
                </span>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-700">
                {adaptiveMode ? "Wizard Active" : adaptiveStatus}
              </span>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50 p-3">
              <Bot className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-medium text-slate-800">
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
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Application Completion
            </h2>
            <span className="text-xs font-semibold text-blue-600">
              {applicationSubmitted ? "100%" : `${completionPct}%`}
            </span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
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
                        done ? "text-emerald-600" : "text-slate-300"
                      }`}
                    />
                    {FORM_SECTION_LABELS[sec]}
                  </span>
                  <span className={done ? "text-emerald-700 font-medium" : "text-slate-400"}>
                    {done ? "Complete" : "Pending"}
                  </span>
                </li>
              );
            })}
          </ul>
          <Link
            href="/application"
            className="mt-4 block w-full rounded-lg border border-slate-200 py-2 text-center text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {applicationSubmitted ? "View Submitted Application" : "Continue Application"}
          </Link>
        </div>

        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Recent Transactions
              </h2>
              <p className="text-xs text-slate-500">
                Sample activity ledger (non-production mock data)
              </p>
            </div>
            <Link
              href="/transactions"
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="pb-2.5 font-medium">Merchant</th>
                  <th className="pb-2.5 font-medium">Category</th>
                  <th className="pb-2.5 font-medium">Date</th>
                  <th className="pb-2.5 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_TRANSACTIONS.slice(0, 5).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 font-medium text-slate-800">
                      <span className="inline-flex items-center gap-1.5">
                        {tx.type === "credit" ? (
                          <ArrowDownRight className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                        )}
                        {tx.merchant}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-500">{tx.category}</td>
                    <td className="py-2.5 text-slate-500">{tx.date}</td>
                    <td
                      className={`py-2.5 text-right font-semibold ${
                        tx.type === "credit" ? "text-emerald-700" : "text-slate-900"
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
