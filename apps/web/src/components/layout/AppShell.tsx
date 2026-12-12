"use client";

import React, { useState } from "react";
import { AuraGenProvider } from "@/context/AuraGenContext";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AuraGenProvider>
      <div className="flex min-h-screen bg-[#f4f6f9] text-[#0b1526]">
        <Sidebar
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopNav onOpenMobile={() => setMobileOpen(true)} />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </AuraGenProvider>
  );
}
