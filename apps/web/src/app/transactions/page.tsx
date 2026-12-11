"use client";

import React, { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Search } from "lucide-react";
import { SAMPLE_TRANSACTIONS, formatINR } from "@/services/mockData";

export default function TransactionsPage() {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const filtered = useMemo(() => {
    return SAMPLE_TRANSACTIONS.filter((tx) => {
      const matchesCat =
        categoryFilter === "ALL" || tx.category === categoryFilter;
      const matchesQuery =
        tx.merchant.toLowerCase().includes(query.toLowerCase()) ||
        tx.id.toLowerCase().includes(query.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [query, categoryFilter]);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Transaction History (Sample Data)
          </h2>
          <p className="text-xs text-slate-500">
            Demonstration financial ledger — values are mock records for UI context.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search merchant or ID..."
              className="rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Salary">Salary</option>
            <option value="Housing">Housing</option>
            <option value="Groceries">Groceries</option>
            <option value="Transport">Transport</option>
            <option value="Utilities">Utilities</option>
            <option value="Savings">Savings</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="pb-3 font-medium">Transaction ID</th>
              <th className="pb-3 font-medium">Merchant</th>
              <th className="pb-3 font-medium">Category</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/70">
                <td className="py-3 font-mono text-slate-500">{tx.id}</td>
                <td className="py-3 font-medium text-slate-800">
                  <span className="inline-flex items-center gap-1.5">
                    {tx.type === "credit" ? (
                      <ArrowDownRight className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    {tx.merchant}
                  </span>
                </td>
                <td className="py-3 text-slate-600">{tx.category}</td>
                <td className="py-3 text-slate-500">{tx.date}</td>
                <td className="py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      tx.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {tx.status}
                  </span>
                </td>
                <td
                  className={`py-3 text-right font-semibold ${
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
  );
}
