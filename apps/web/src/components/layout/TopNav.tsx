"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, Menu, User, Wifi, WifiOff } from "lucide-react";
import { useAuraGen } from "@/context/AuraGenContext";

const PAGE_TITLES: Record<string, { title: string; breadcrumb: string }> = {
  "/": { title: "Financial Overview", breadcrumb: "Overview" },
  "/dashboard": { title: "Financial Overview", breadcrumb: "Overview" },
  "/application": {
    title: "Financial Application",
    breadcrumb: "Financial Application",
  },
  "/adaptive": {
    title: "Adaptive Conversational Wizard",
    breadcrumb: "Adaptive Wizard",
  },
  "/transactions": { title: "Transactions", breadcrumb: "Transactions" },
  "/monitor": {
    title: "Adaptive UI & Cognitive Load Monitor",
    breadcrumb: "Monitor",
  },
  "/demo": { title: "Demo & Testing Console", breadcrumb: "Demo & Testing" },
  "/settings": { title: "Settings", breadcrumb: "Settings" },
};

export function TopNav({ onOpenMobile }: { onOpenMobile: () => void }) {
  const pathname = usePathname();
  const {
    wsStatus,
    applicationSubmitted,
    completedSections,
    adaptiveMode,
    notifications,
  } = useAuraGen();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const meta = PAGE_TITLES[pathname] ?? {
    title: "AuraGen Workspace",
    breadcrumb: "Workspace",
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 sm:px-6 backdrop-blur-xs shadow-[0_1px_2px_rgba(11,25,44,0.03)]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Link href="/dashboard" className="hover:text-[#0b1526] transition-colors">
              AuraGen
            </Link>
            <ChevronRight className="h-3 w-3 text-slate-400" />
            <span className="text-slate-700 font-medium">{meta.breadcrumb}</span>
          </div>
          <h1 className="text-base sm:text-lg font-semibold tracking-tight text-[#0b1526] leading-tight">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Application status */}
        <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/80 px-3 py-1 text-xs font-medium text-slate-700 tabular-nums">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              applicationSubmitted
                ? "bg-teal-600"
                : adaptiveMode
                  ? "bg-blue-700"
                  : "bg-amber-500"
            }`}
          />
          {applicationSubmitted
            ? "Submitted (Demo)"
            : adaptiveMode
              ? "Adaptive Wizard Active"
              : `App Progress: ${completedSections.length}/5`}
        </span>

        {/* WebSocket live status */}
        <span
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
            wsStatus === "connected"
              ? "border-teal-200 bg-teal-50/80 text-teal-800"
              : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
          title="WebSocket telemetry connection status"
        >
          {wsStatus === "connected" ? (
            <Wifi className="h-3.5 w-3.5 text-teal-700" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-slate-400" />
          )}
          <span className="capitalize">{wsStatus}</span>
        </span>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {notifications.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-800 text-[10px] font-semibold text-white tabular-nums">
                {Math.min(9, notifications.length)}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl z-40">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-[#0b1526]">
                  Adaptive System Events
                </span>
                <span className="text-[11px] font-medium text-teal-700">Live feed</span>
              </div>
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg border border-slate-100 bg-slate-50/80 p-2.5"
                  >
                    <div className="text-xs font-medium text-[#0b1526]">
                      {n.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {n.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0b1526] transition-colors"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0b192c] text-white">
              <User className="h-3.5 w-3.5" />
            </div>
            <span className="hidden sm:inline">Demo User</span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-40">
              <div className="px-2.5 py-2 border-b border-slate-100">
                <div className="text-xs font-semibold text-[#0b1526]">
                  Aarav Sharma (Sample)
                </div>
                <div className="text-[11px] text-slate-500">
                  Local Prototype Session
                </div>
              </div>
              <Link
                href="/application"
                onClick={() => setProfileOpen(false)}
                className="mt-1 block rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-[#0b1526]"
              >
                Financial Application
              </Link>
              <Link
                href="/monitor"
                onClick={() => setProfileOpen(false)}
                className="block rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-[#0b1526]"
              >
                Cognitive Load Monitor
              </Link>
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="block rounded-lg px-2.5 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-[#0b1526]"
              >
                Settings
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
