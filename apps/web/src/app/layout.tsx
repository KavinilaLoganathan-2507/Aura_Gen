import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "AuraGen — Self-Healing Generative UI via Cognitive Load",
  description:
    "Adaptive financial application prototype powered by interaction telemetry, LangChain UI generation, and Babel AST validation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#f4f6f9] text-[#0b1526] font-sans">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
