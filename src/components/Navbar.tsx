"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  Columns3,
  Cpu,
  Database,
  Gauge,
  Info,
  Mail,
  MoreHorizontal,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { clearAllFoundrMapStorage } from "@/lib/storage";
import { useToast } from "@/components/ToastProvider";
import type { AIMode } from "@/types";

const NAV_TABS = [
  { label: "Dashboard", href: "/dashboard", icon: Gauge, matchPaths: ["/dashboard"] },
  { label: "People", href: "/discover", icon: Users, matchPaths: ["/discover"] },
  { label: "Pipeline", href: "/pipeline", icon: Columns3, matchPaths: ["/pipeline"] },
  { label: "Messages", href: "/drafts", icon: Mail, matchPaths: ["/drafts"] },
  { label: "Meetings", href: "/meetings", icon: Calendar, matchPaths: ["/meetings"] },
  {
    label: "Profile",
    href: "/profile",
    icon: UserCheck,
    matchPaths: ["/profile", "/onboarding"],
  },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [aiMode, setAiMode] = useState<AIMode>("Zero-Key Grounded Mode");
  const [startupCount, setStartupCount] = useState<number>(200);
  const [infoOpen, setInfoOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleResetDemo = () => {
    clearAllFoundrMapStorage();
    setMenuOpen(false);
    toast("Profile & demo state reset", "info");
    if (pathname === "/onboarding") {
      window.location.reload();
    } else {
      router.push("/onboarding");
    }
  };

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { aiMode?: AIMode; startupCount?: number }) => {
        if (d.aiMode) setAiMode(d.aiMode);
        if (typeof d.startupCount === "number") setStartupCount(d.startupCount);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left Brand Mark: 3-bar ascending blue mark + FoundrMap */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-end justify-center gap-0.5 rounded-lg bg-blue-50 p-1.5"
            >
              <span className="h-2 w-1 rounded-xs bg-[#0038FF]" />
              <span className="h-3 w-1 rounded-xs bg-[#0038FF]" />
              <span className="h-4 w-1 rounded-xs bg-[#002ED6]" />
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              FoundrMap
            </span>
          </Link>

          {/* Desktop 6-Tab Navigation (lg+) */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.matchPaths.includes(pathname);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-blue-50/70 font-semibold text-[#0038FF]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  {isActive && (
                    <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-[#0038FF]" />
                  )}
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="relative flex shrink-0 items-center gap-2">
            <div
              title="Active AI inference tier"
              className="hidden items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 sm:flex"
            >
              {aiMode === "Ollama Local" ? (
                <Cpu className="h-3.5 w-3.5 text-emerald-600" />
              ) : aiMode === "Open-Source LLM" ? (
                <Sparkles className="h-3.5 w-3.5 text-[#0038FF]" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5 text-[#0038FF]" />
              )}
              <span className="hidden md:inline">{aiMode}</span>
            </div>

            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Architecture and Safety"
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Info className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden xl:inline">Architecture &amp; Safety</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Quick menu"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 z-50 w-52 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg">
                <Link
                  href="/onboarding"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Upload New Resume
                </Link>
                <Link
                  href="/methodology"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Methodology &amp; Cost Math
                </Link>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Demo Data
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile 6-Tab Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-[#E5E7EB] bg-white/95 backdrop-blur lg:hidden"
      >
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.matchPaths.includes(pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-medium transition-colors",
                isActive ? "font-semibold text-[#0038FF]" : "text-slate-500"
              )}
            >
              {isActive && (
                <span className="absolute inset-x-2 top-0 h-0.5 rounded-full bg-[#0038FF]" />
              )}
              <Icon className="h-4 w-4" />
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Architecture & Safety Modal */}
      {infoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  How FoundrMap Works â€” Architecture &amp; Safety
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Zero-cost, verifiable Indian startup cold-outreach stack
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-3 rounded-xl border border-[#E5E7EB] bg-slate-50/70 p-3.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#0038FF]" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Active AI Engine: {aiMode}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">
                    3-tier open-source fallback: Local Ollama â†’ Groq/HF
                    Open-Source LLM â†’ Zero-Key Grounded Mode. Emails strictly
                    cite verified resume and founder facts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-[#E5E7EB] bg-slate-50/70 p-3.5">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-[#0038FF]" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Startup Database: {startupCount} Verified Indian Startups
                  </p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">
                    Sourced via reproducible{" "}
                    <code className="font-mono">yc-oss/api</code> script +
                    official company About pages, with live $0 6-layer DNS MX,
                    SPF/DMARC, and Gravatar MD5 discovery.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold text-emerald-950">
                    Safety Guarantee: Ethereal SMTP Sandbox
                  </p>
                  <p className="mt-0.5 leading-relaxed text-emerald-800">
                    FoundrMap never emails real founders. All test sends route
                    to Nodemailer&apos;s Ethereal sandbox (returning a clickable
                    preview URL) or your own test email if configured.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <Link
                href="/methodology"
                onClick={() => setInfoOpen(false)}
                className="text-xs font-semibold text-[#0038FF] hover:underline"
              >
                Read Full Methodology &amp; Cost Math â†’
              </Link>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
