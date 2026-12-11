"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ArrowLeftRight,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useAuraGen } from "@/context/AuraGenContext";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/application", label: "Financial Application", icon: FileText },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/monitor", label: "Adaptive UI Monitor", icon: Activity },
  { href: "/adaptive", label: "Adaptive Wizard", icon: Sparkles },
  { href: "/demo", label: "Demo & Testing", icon: FlaskConical },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const { cognitiveMetrics, adaptiveMode } = useAuraGen();

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-semibold text-sm shadow-xs">
            AG
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-slate-900">
              AuraGen
            </div>
            <div className="text-[11px] text-slate-500 leading-none">
              Adaptive Financial UI
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        <div className="px-2.5 pb-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href ||
            (item.href === "/dashboard" && pathname === "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700 border border-blue-100"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 ${
                    active ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                {item.label}
              </span>
              {item.href === "/adaptive" && adaptiveMode && (
                <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Active
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Compact Cognitive Load Summary Pill */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700">Friction Score</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                cognitiveMetrics.level === "high"
                  ? "bg-rose-50 text-rose-700"
                  : cognitiveMetrics.level === "moderate"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {cognitiveMetrics.score}/100
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                cognitiveMetrics.level === "high"
                  ? "bg-rose-500"
                  : cognitiveMetrics.level === "moderate"
                    ? "bg-amber-500"
                    : "bg-blue-600"
              }`}
              style={{ width: `${Math.min(100, cognitiveMetrics.score)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500">
            Heuristic interaction signal
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{navContent}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
