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
    <div className="flex h-full flex-col bg-[#0b192c] text-slate-200 border-r border-[#182b47]">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#182b47]">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-teal-600 text-white font-semibold text-sm shadow-sm ring-1 ring-white/15">
            AG
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-white">
              AuraGen
            </div>
            <div className="text-[11px] text-slate-400 leading-none">
              Adaptive Financial UI
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-[#142642] hover:text-white transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        <div className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400/80">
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
              className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "bg-[#152946] text-white border border-[#24426e] shadow-xs"
                  : "text-slate-300/90 hover:bg-[#12223a] hover:text-white border border-transparent"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    active ? "text-teal-400" : "text-slate-400"
                  }`}
                />
                {item.label}
              </span>
              {item.href === "/adaptive" && adaptiveMode && (
                <span className="rounded-full bg-teal-500/20 border border-teal-400/30 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                  Active
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Compact Cognitive Load Summary Pill */}
      <div className="p-3 border-t border-[#182b47] bg-[#091424]">
        <div className="rounded-xl border border-[#1d3252] bg-[#102139] p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-200">Friction Score</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                cognitiveMetrics.level === "high"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  : cognitiveMetrics.level === "moderate"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    : "bg-teal-500/20 text-teal-300 border border-teal-500/30"
              }`}
            >
              {cognitiveMetrics.score}/100
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#1b3050] overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                cognitiveMetrics.level === "high"
                  ? "bg-rose-400"
                  : cognitiveMetrics.level === "moderate"
                    ? "bg-amber-400"
                    : "bg-teal-400"
              }`}
              style={{ width: `${Math.min(100, cognitiveMetrics.score)}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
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
            className="fixed inset-0 bg-[#0b192c]/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
