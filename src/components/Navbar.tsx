"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Compass,
  Cpu,
  Database,
  Info,
  Menu,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { clearAllFoundrMapStorage } from "@/lib/storage";
import { useToast } from "@/components/ToastProvider";
import type { AIMode } from "@/types";

const STEPS = [
  { num: 1, label: "Background", href: "/onboarding", matchPaths: ["/onboarding"] },
  { num: 2, label: "Discover", href: "/discover", matchPaths: ["/discover"] },
  { num: 3, label: "Drafts", href: "/drafts", matchPaths: ["/drafts"] },
  { num: 4, label: "Pipeline", href: "/pipeline", matchPaths: ["/pipeline"] },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [aiMode, setAiMode] = useState<AIMode>("Zero-Key Grounded Mode");
  const [startupCount, setStartupCount] = useState<number>(200);
  const [infoOpen, setInfoOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleResetDemo = () => {
    clearAllFoundrMapStorage();
    setMobileMenuOpen(false);
    toast("Profile & demo state reset", "info");
    if (pathname === "/" || pathname === "/onboarding") {
      window.location.reload();
    } else {
      router.push("/");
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

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Compass className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-slate-900">
              FoundrMap
            </span>
            <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 sm:inline-block">
              India
            </span>
          </Link>

          {/* Desktop / Tablet Step Navigation (md+) */}
          <nav className="hidden shrink-0 items-center gap-1 md:flex lg:gap-2">
            {STEPS.map((step, idx) => {
              const isActive = step.matchPaths.includes(pathname);
              return (
                <React.Fragment key={step.num}>
                  <Link
                    href={step.href}
                    className={cn(
                      "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold",
                        isActive
                          ? "bg-blue-600 text-white"
                          : "bg-slate-200 text-slate-700"
                      )}
                    >
                      {step.num}
                    </span>
                    <span>{step.label}</span>
                  </Link>
                  {idx < STEPS.length - 1 && (
                    <span className="text-slate-300">/</span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Desktop Right Controls (md+) */}
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset Demo / Switch Profile"
              aria-label="Reset Demo or Switch Profile"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden xl:inline">Reset Demo</span>
            </button>

            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="Architecture and Safety"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Info className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden lg:inline">Architecture & Safety</span>
            </button>

            <div
              title="Active AI inference tier"
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {aiMode === "Ollama Local" ? (
                <Cpu className="h-3.5 w-3.5 text-emerald-600" />
              ) : aiMode === "Open-Source LLM" ? (
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              )}
              <span className="hidden xl:inline">{aiMode}</span>
            </div>
          </div>

          {/* Mobile Hamburger Toggle (< md) with >=44px tap target */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Collapsible Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <nav className="space-y-1">
              {STEPS.map((step) => {
                const isActive = step.matchPaths.includes(pathname);
                return (
                  <Link
                    key={step.num}
                    href={step.href}
                    className={cn(
                      "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                        isActive
                          ? "bg-blue-600 text-white"
                          : "bg-slate-200 text-slate-700"
                      )}
                    >
                      {step.num}
                    </span>
                    <span>{step.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
              <div className="flex min-h-[44px] items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700">
                <span className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  Active AI Mode
                </span>
                <span className="font-semibold text-slate-900">{aiMode}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setInfoOpen(true);
                  }}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Info className="h-4 w-4 text-slate-400" />
                  Architecture & Safety
                </button>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4 text-slate-400" />
                  Reset Demo
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {infoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  How FoundrMap Works — Architecture & Safety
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
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Active AI Engine: {aiMode}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">
                    3-tier open-source fallback: Local Ollama → Groq/HF
                    Open-Source LLM → Zero-Key Grounded Mode. Emails strictly
                    cite verified resume and founder facts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Startup Database: {startupCount} Verified Indian Startups
                  </p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">
                    Sourced via reproducible{" "}
                    <code className="font-mono">yc-oss/api</code> script +
                    official company About pages, with live $0 DNS MX and
                    mail-provider fingerprinting.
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
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Read Full Methodology &amp; Cost Math →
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
