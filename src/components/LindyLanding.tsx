"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  FileCode2,
  FileText,
  Globe,
  Mail,
  Menu,
  Shield,
  Sparkles,
  Terminal,
  X,
  Zap,
} from "lucide-react";

const ECOSYSTEM_STARTUPS = [
  "Sarvam AI",
  "Composio",
  "Razorpay",
  "Zerodha",
  "Postman",
  "BrowserStack",
  "Hasura",
  "Groww",
  "Pixxel",
  "Ather Energy",
  "SigNoz",
  "Emergent",
];

const SHOWCASE_STEPS = [
  {
    num: "01",
    title: "Reads your real background.",
    desc: "Upload any PDF resume or try the 1-click demo; extracts clean, editable Education, Skills, Projects, and Experience chips.",
  },
  {
    num: "02",
    title: "Matches with zero black-box guesswork.",
    desc: "Hybrid TF-IDF + structured overlap ranks 200 Indian startups with transparent Why You Match tags and a 100-point breakdown.",
  },
  {
    num: "03",
    title: "Verifies mail servers live at $0.",
    desc: "DNS MX lookup + dns.google DoH fallback auto-fingerprints Google Workspace, Microsoft 365, and Zoho Mail.",
  },
  {
    num: "04",
    title: "Writes grounded 3-touch sequences.",
    desc: "Initial cold email + Day 3 bump + Day 7 final note, audited by a live Grounded Facts Used strip and Spam-Guard Meter.",
  },
  {
    num: "05",
    title: "Tracks every founder from draft to call.",
    desc: "Table & Kanban pipeline with Ethereal preview links, notes, and 1-click CSV export.",
  },
];

const USE_CASE_TABS = [
  { id: "match", label: "Match Founders" },
  { id: "mx", label: "Verify MX Live" },
  { id: "sequence", label: "Draft 3-Touch" },
  { id: "spam", label: "Spam-Guard" },
  { id: "templates", label: "Custom Templates" },
  { id: "pipeline", label: "Track Pipeline" },
] as const;

type UseCaseId = (typeof USE_CASE_TABS)[number]["id"];

const FAQ_ITEMS = [
  {
    q: "How is FoundrMap different from Mapped?",
    a: "Mapped focuses on US investment banking and gates custom templates behind a $49.99/mo paywall. FoundrMap is purpose-built for students and early-career builders targeting 40 verified Indian startups, runs with zero paid API keys, includes live $0 DNS MX + mail-provider fingerprinting, 3-touch sequences, Spam-Guard, and free reusable templates.",
  },
  {
    q: "Will FoundrMap ever email real founders during testing?",
    a: "Never. Every send defaults to Ethereal Email's fake SMTP sandbox (returning a clickable preview URL), and self-SMTP mode explicitly blocks any recipient address whose domain matches a startup in FoundrMap's database.",
  },
  {
    q: "Do I need an API key to run or test it?",
    a: "No. FoundrMap works 100% end-to-end with zero environment variables configured via its Zero-Key Grounded Mode. Optionally, you can connect local Ollama or a free Groq / Hugging Face token for Tier 1/2 open-source LLM inference.",
  },
  {
    q: "How was the 40-startup Indian founder database sourced?",
    a: "FoundrMap combines active Indian startups from the public MIT-licensed yc-oss/api directory (reproducible via node scripts/fetch_yc_india.mjs) with curated founder, tech stack, and recent public milestone data from official company About pages (verifiedAt: 2026-12-05).",
  },
  {
    q: "How does live MX verification and mail-provider detection work?",
    a: "Clicking Verify Domain MX (or Batch Verify Top 5 MX) runs a real-time DNS MX lookup via Node.js dns/promises with a dns.google DNS-over-HTTPS fallback, then fingerprints Google Workspace, Microsoft 365, Zoho Mail, or Email Forwarding at $0.00 cost.",
  },
  {
    q: "How do I run it locally or deploy my own instance?",
    a: "Clone the GitHub repository, run npm install && npm run dev for local development, or deploy directly to Vercel (native Next.js full-stack) or Render (via the included render.yaml Blueprint).",
  },
];

export function LindyLanding() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [activeUseCase, setActiveUseCase] = useState<UseCaseId>("match");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#111827]">
      {/* 1. Clean Landing Header */}
      <header className="sticky top-0 z-40 border-b border-[#E5E7EB]/80 bg-[#FCFBF7]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
              <Compass className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight text-[#111827]">
              FoundrMap
            </span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#how-it-works" className="hover:text-[#111827]">
              How it works
            </a>
            <a href="#use-cases" className="hover:text-[#111827]">
              Use cases
            </a>
            <a href="#safety" className="hover:text-[#111827]">
              Safety
            </a>
            <a href="#costs" className="hover:text-[#111827]">
              Costs
            </a>
            <a href="#faq" className="hover:text-[#111827]">
              FAQ
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <a
              href="https://github.com/shaikmohammedyasin-create/foundrmap-proofr"
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:text-[#111827]"
            >
              GitHub
            </a>
            <Link
              href="/onboarding"
              className="rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50"
            >
              Upload Resume
            </Link>
            <Link
              href="/onboarding?demo=1"
              className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
            >
              Try 1-Click Demo
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-slate-700 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E5E7EB] bg-[#FCFBF7] px-4 py-4 md:hidden">
            <nav className="space-y-1 text-sm font-medium text-slate-700">
              {[
                { href: "#how-it-works", label: "How it works" },
                { href: "#use-cases", label: "Use cases" },
                { href: "#safety", label: "Safety" },
                { href: "#costs", label: "Costs" },
                { href: "#faq", label: "FAQ" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-lg px-3 hover:bg-white"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="https://github.com/shaikmohammedyasin-create/foundrmap-proofr"
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] items-center rounded-lg px-3 hover:bg-white"
              >
                GitHub Repo
              </a>
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#E5E7EB] pt-3">
              <Link
                href="/onboarding"
                className="flex min-h-[44px] items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-slate-900"
              >
                Upload Resume
              </Link>
              <Link
                href="/onboarding?demo=1"
                className="flex min-h-[44px] items-center justify-center rounded-lg bg-[#2563EB] text-xs font-semibold text-white"
              >
                Try 1-Click Demo
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero Section + Floating Icon Arc + Live App Window Mockup */}
      <section className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:px-8">
        {/* Ambient radial glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-24 -z-0 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#FEF3C7]/60 via-[#DBEAFE]/50 to-[#FEF3C7]/60 blur-3xl"
        />

        {/* Floating Icon Arc (lg:+ only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none mx-auto hidden max-w-6xl lg:block"
        >
          <div className="relative h-0">
            <div className="absolute left-8 top-4 flex h-11 w-11 -rotate-6 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-slate-500 opacity-75 shadow-xs">
              <FileText className="h-5 w-5" />
            </div>
            <div className="absolute left-24 top-24 flex h-11 w-11 rotate-3 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-blue-600 opacity-75 shadow-xs">
              <Code2 className="h-5 w-5" />
            </div>
            <div className="absolute left-6 top-44 flex h-11 w-11 -rotate-3 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-amber-600 opacity-70 shadow-xs">
              <Globe className="h-5 w-5" />
            </div>
            <div className="absolute left-20 top-64 flex h-11 w-11 rotate-6 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-emerald-600 opacity-65 shadow-xs">
              <Shield className="h-5 w-5" />
            </div>

            <div className="absolute right-8 top-4 flex h-11 w-11 rotate-6 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-blue-600 opacity-75 shadow-xs">
              <Mail className="h-5 w-5" />
            </div>
            <div className="absolute right-24 top-24 flex h-11 w-11 -rotate-3 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-amber-500 opacity-75 shadow-xs">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="absolute right-6 top-44 flex h-11 w-11 rotate-3 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-slate-700 opacity-70 shadow-xs">
              <FileCode2 className="h-5 w-5" />
            </div>
            <div className="absolute right-20 top-64 flex h-11 w-11 -rotate-6 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white/85 text-slate-600 opacity-65 shadow-xs">
              <Terminal className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-[#111827] sm:text-6xl sm:leading-[1.06]">
            Map your founders,
            <span className="block text-[#D99B26]">get replies.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            FoundrMap matches your real resume to Indian startup founders,
            verifies domain MX records live, and drafts grounded 3-touch
            outreach you review before sending.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/onboarding?demo=1"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] sm:w-auto"
            >
              Try 1-Click Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-6 py-3 text-sm font-semibold text-slate-900 shadow-2xs transition-colors hover:bg-slate-50 sm:w-auto"
            >
              Upload Resume
            </Link>
          </div>

          <p className="mt-4 text-xs font-medium text-slate-500">
            $0.00 to run · No paid API keys required · Safe Ethereal Sandbox
          </p>
        </div>

        {/* Hero Product Showcase Window */}
        <div className="relative z-10 mx-auto mt-12 max-w-5xl">
          <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xl">
            {/* Window Top Chrome */}
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-slate-50/80 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              </div>
              <span className="rounded-md border border-[#E5E7EB] bg-white px-3 py-0.5 text-[11px] font-medium text-slate-500">
                foundrmap-proofr.vercel.app/drafts
              </span>
              <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 sm:inline-block">
                Safe Sandbox Active
              </span>
            </div>

            {/* Split App Preview */}
            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Sidebar: Top Matches */}
              <div className="border-b border-[#E5E7EB] bg-slate-50/50 p-4 md:col-span-4 md:border-b-0 md:border-r">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Top Matches (200 Startups)
                </p>
                <div className="mt-3 space-y-1.5">
                  {[
                    { rank: "#1", name: "Composio", score: 95, active: true },
                    { rank: "#2", name: "Emergent", score: 90, active: false },
                    { rank: "#3", name: "ToolJet", score: 90, active: false },
                    { rank: "#4", name: "Sarvam AI", score: 88, active: false },
                    { rank: "#5", name: "SuperTokens", score: 88, active: false },
                  ].map((row) => (
                    <div
                      key={row.name}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs ${
                        row.active
                          ? "border border-blue-200 bg-blue-50/80 font-semibold text-[#111827]"
                          : "text-slate-600"
                      }`}
                    >
                      <span>
                        <span className="mr-1.5 font-mono text-[11px] text-slate-400">
                          {row.rank}
                        </span>
                        {row.name}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          row.active
                            ? "bg-[#2563EB] text-white"
                            : "bg-slate-200/70 text-slate-700"
                        }`}
                      >
                        {row.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Main Pane: Selected Founder + Grounded Draft */}
              <div className="space-y-4 p-5 md:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#111827]">
                        Soham Ganatra
                      </span>
                      <span className="text-xs text-slate-500">
                        Co-Founder, Composio
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Bengaluru · Seed · soham@composio.dev
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    MX Valid · Google Workspace
                  </span>
                </div>

                <div className="space-y-2 rounded-xl border border-[#E5E7EB] bg-[#FCFBF7] p-4 text-xs leading-relaxed text-slate-700">
                  <p className="font-semibold text-[#111827]">
                    Subject: Agentic RAG evals + Composio&apos;s tooling
                  </p>
                  <p>
                    Hi Soham — loved seeing Composio open-source SWE-Kit and hit
                    20k+ GitHub stars. I&apos;m Aarav (IIIT Hyderabad), and I
                    built an open-source Agentic RAG eval CLI in Python &amp;
                    FastAPI...
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 font-medium text-blue-900">
                    4 Grounded Facts Used · Spam-Guard: 100w · Zero Cliches
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    href="/onboarding?demo=1"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Send Safe Test Email
                  </Link>
                  <Link
                    href="/onboarding?demo=1"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    View Grounded Facts
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Curated Startup Logo Strip */}
      <section className="border-y border-[#E5E7EB] bg-white/70 py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-medium text-slate-500">
            Curated directory of 200 verified Indian startups you can reach
            today.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            {ECOSYSTEM_STARTUPS.map((name) => (
              <span
                key={name}
                className="text-sm font-semibold tracking-tight text-slate-600"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive 5-Step Split Feature Showcase (#how-it-works) */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            MORE THAN A TEMPLATE
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Why FoundrMap feels like a{" "}
            <span className="text-[#D99B26]">real unfair advantage.</span>
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left column: 5 clickable steps */}
          <div className="space-y-6 lg:col-span-5">
            {SHOWCASE_STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`block w-full rounded-xl border p-4 text-left transition-all ${
                    isActive
                      ? "border-[#E5E7EB] bg-white shadow-xs"
                      : "border-transparent opacity-50 hover:opacity-85"
                  }`}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold text-[#D99B26]">
                      {step.num}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#111827]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right column: Sticky pastel stage */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-[#F0F7FF] via-[#F8FAFC] to-[#FEF9EC] p-6 shadow-sm sm:p-8">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-md">
                {activeStep === 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="text-xs font-semibold text-[#111827]">
                        What FoundrMap Read
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Parsed locally · unpdf
                      </span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Education
                        </p>
                        <span className="mt-1 inline-block rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-800">
                          B.Tech Computer Science &amp; Engineering, IIIT
                          Hyderabad
                        </span>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Skills
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {["Python", "TypeScript", "Next.js", "FastAPI", "PyTorch"].map(
                            (s) => (
                              <span
                                key={s}
                                className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-medium text-blue-800"
                              >
                                {s}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Projects
                        </p>
                        <span className="mt-1 inline-block rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700">
                          Open-source Agentic RAG evaluation CLI (320+ stars)
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="text-xs font-semibold text-[#111827]">
                        Hybrid Match Breakdown — Soham Ganatra (Composio)
                      </span>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                        95 / 100
                      </span>
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {[
                        { label: "Tech Stack Overlap", val: "35/35", pct: "100%" },
                        { label: "Domain Alignment", val: "30/30", pct: "100%" },
                        { label: "Background & Interests", val: "15/20", pct: "75%" },
                        { label: "Hiring & Stage Signal", val: "15/15", pct: "100%" },
                      ].map((bar) => (
                        <div key={bar.label}>
                          <div className="flex justify-between font-medium text-slate-700">
                            <span>{bar.label}</span>
                            <span className="font-mono text-slate-500">
                              {bar.val}
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#2563EB]"
                              style={{ width: bar.pct }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="font-semibold text-[#111827]">
                        Live DNS MX &amp; Provider Fingerprint
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                        MX Valid · Google Workspace
                      </span>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
                      <div>[1] aspmx.l.google.com</div>
                      <div>[5] alt1.aspmx.l.google.com</div>
                      <div>[5] alt2.aspmx.l.google.com</div>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Recommended: <strong>soham@composio.dev</strong> · Cost:
                      $0.00 (Node.js dns/promises + dns.google fallback)
                    </p>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1 text-center font-semibold">
                      <span className="rounded bg-white py-1 text-[#2563EB] shadow-2xs">
                        1. Initial
                      </span>
                      <span className="py-1 text-slate-600">2. Day 3</span>
                      <span className="py-1 text-slate-600">3. Day 7</span>
                    </div>
                    <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-3 text-blue-950">
                      <p className="font-semibold">Grounded Facts Used (3)</p>
                      <p className="mt-1 text-[11px] text-blue-800">
                        • Composio SWE-Kit (20k+ stars) • IIIT Hyderabad •
                        Agentic RAG CLI
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                        104 words (75–140w)
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                        Subject 42/60 chars
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                        Zero Cliches
                      </span>
                    </div>
                  </div>
                )}

                {activeStep === 4 && (
                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="font-semibold text-[#111827]">
                        Outreach Pipeline
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        Export CSV
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <div className="text-base font-semibold text-[#111827]">
                          5
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Shortlisted
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <div className="text-base font-semibold text-[#2563EB]">
                          3
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Test Sent
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
                        <div className="text-base font-semibold text-emerald-600">
                          1
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Coffee Chat
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                      <span className="font-medium text-slate-800">
                        Soham Ganatra · Composio
                      </span>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                        Test Sent · Ethereal Link
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive Use-Case Pill Switcher (#use-cases) */}
      <section
        id="use-cases"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            USE CASES
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            What builders hand to{" "}
            <span className="text-[#D99B26]">FoundrMap.</span>
          </h2>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {USE_CASE_TABS.map((tab) => {
            const active = activeUseCase === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveUseCase(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white shadow-xs"
                    : "border border-[#E5E7EB] bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mx-auto mt-8 max-w-4xl overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-slate-900 px-4 py-2.5 text-white">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="text-[11px] font-medium text-slate-300">
              FoundrMap Workspace —{" "}
              {USE_CASE_TABS.find((t) => t.id === activeUseCase)?.label}
            </span>
            <span className="text-[11px] text-slate-400">v4.0</span>
          </div>

          <div className="p-6 text-xs text-slate-700 sm:p-8">
            {activeUseCase === "match" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#111827]">
                  200 Indian Startups Ranked by Tech + Domain + Hiring Signal
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {[
                    { name: "Soham Ganatra", co: "Composio · Bengaluru", score: 95 },
                    { name: "Mukund Jha", co: "Emergent · Bengaluru", score: 90 },
                    { name: "Pratyush Kumar", co: "Sarvam AI · Bengaluru", score: 88 },
                  ].map((f) => (
                    <div
                      key={f.name}
                      className="rounded-xl border border-[#E5E7EB] bg-[#FCFBF7] p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#111827]">
                          {f.name}
                        </span>
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 font-semibold text-[#2563EB]">
                          {f.score}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">{f.co}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeUseCase === "mx" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#111827]">
                  Batch Verify Top 5 MX + Mail-Provider Fingerprinting
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "composio.dev → Google Workspace",
                    "sarvam.ai → Google Workspace",
                    "zerodha.com → Google Workspace",
                    "zoho.com → Zoho Mail",
                  ].map((badge) => (
                    <span
                      key={badge}
                      className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200"
                    >
                      MX Valid · {badge}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeUseCase === "sequence" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#111827]">
                  3-Touch Grounded Sequence (Initial · Day 3 · Day 7)
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-[#E5E7EB] bg-slate-50 p-3">
                    <p className="font-semibold text-[#2563EB]">1. Initial (105w)</p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Leads with shared stack + recent verifiable milestone.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-slate-50 p-3">
                    <p className="font-semibold text-[#2563EB]">2. Day 3 (48w)</p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Polite bump + fresh angle from founder&apos;s interests.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-slate-50 p-3">
                    <p className="font-semibold text-[#2563EB]">3. Day 7 (35w)</p>
                    <p className="mt-1 text-[11px] text-slate-600">
                      Respectful close-the-loop note with zero pressure.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeUseCase === "spam" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#111827]">
                  Real-Time Outreach Quality &amp; Spam-Guard Meter
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 ring-1 ring-emerald-200">
                    102 words (75–140w)
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 ring-1 ring-emerald-200">
                    Subject 44/60 chars
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 ring-1 ring-emerald-200">
                    Grounded Personalization
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 ring-1 ring-emerald-200">
                    Zero Cliches
                  </span>
                </div>
              </div>
            )}

            {activeUseCase === "templates" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#111827]">
                  Free Custom Reusable Templates with Live Variables
                </p>
                <div className="rounded-xl border border-[#E5E7EB] bg-[#FCFBF7] p-3 font-mono text-[11px] text-slate-700">
                  Hi {"{{founder_first_name}}"}, loved seeing{" "}
                  {"{{shared_hook}}"}. I&apos;m {"{{user_name}}"} (
                  {"{{user_highlight}}"})...
                </div>
              </div>
            )}

            {activeUseCase === "pipeline" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[#111827]">
                  Table &amp; Kanban Pipeline + 1-Click CSV Export
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    "To Contact",
                    "Drafted",
                    "Test Sent (Ethereal Link)",
                    "Replied",
                    "Coffee Chat",
                  ].map((st) => (
                    <span
                      key={st}
                      className="rounded-lg border border-[#E5E7EB] bg-slate-50 px-3 py-1.5 font-medium text-slate-700"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. 3-Card Feature Highlights */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Built for every stage of outreach.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <div className="rounded-xl border border-amber-100 bg-[#FEF9EC] p-4 text-xs">
              <div className="font-semibold text-[#111827]">
                Grounded Facts Used (3)
              </div>
              <div className="mt-1.5 text-[11px] text-slate-600">
                • Sarvam 2B Indic LLM • IIIT Hyderabad • Python + PyTorch
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <Sparkles className="h-4 w-4 text-[#D99B26]" />
              Grounded Personalization
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Only cites verified facts from your CV and the founder&apos;s
              profile.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <div className="rounded-xl border border-blue-100 bg-[#F0F7FF] p-4 text-xs">
              <div className="flex gap-1.5 font-semibold text-[#2563EB]">
                <span className="rounded bg-white px-2 py-0.5">Initial</span>
                <span className="rounded bg-white px-2 py-0.5">Day 3</span>
                <span className="rounded bg-white px-2 py-0.5">Day 7</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <Mail className="h-4 w-4 text-[#2563EB]" />
              3-Touch Follow-Up Sequences
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Coordinated Initial, Day 3, and Day 7 drafts persisted per
              founder.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-2xs">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-xs">
              <div className="flex items-center justify-between font-semibold text-emerald-800">
                <span>Spam-Guard: Zero Cliches</span>
                <span>Free</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#111827]">
              <Zap className="h-4 w-4 text-emerald-600" />
              Free Custom Templates &amp; Spam-Guard
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Reusable variable templates + real-time cliche &amp; word-count
              checks.
            </p>
          </div>
        </div>
      </section>

      {/* 7. 3-Card Safety & Control Section (#safety) */}
      <section
        id="safety"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            SAFETY &amp; FRUGALITY BY DESIGN
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Frugal, grounded, and{" "}
            <span className="text-[#D99B26]">in your control.</span>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Card 1 */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <h3 className="text-base font-semibold text-[#111827]">
              Zero Paid API Keys
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-semibold text-amber-900">
              {[
                "Ollama Local",
                "Groq Llama 3.3",
                "Zero-Key Mode",
                "$0 DNS MX",
              ].map((badge) => (
                <div
                  key={badge}
                  className="rounded-lg border border-amber-200/80 bg-[#FEF3C7]/60 px-2.5 py-2 text-center"
                >
                  {badge}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-600">
              Runs 100% end-to-end with zero paid keys or subscriptions.
            </p>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <h3 className="text-base font-semibold text-[#111827]">
              Strict Safety Guardrails
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-slate-700">
              {[
                "Ethereal SMTP sandbox preview",
                "Hard block on startup domains",
                "Zero API keys committed to Git",
                "Resume stays in your browser",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-[#D99B26]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Card 3: Lindy 3-step stacked pill visual */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <h3 className="text-base font-semibold text-[#111827]">
              In your control
            </h3>
            <div className="mt-4 space-y-2 text-xs font-medium">
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-slate-50 px-3.5 py-2.5 text-slate-700">
                <span className="font-mono text-[11px] text-slate-400">1</span>
                <span>FoundrMap drafts the sequence</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl bg-[#111827] px-3.5 py-2.5 text-white shadow-sm">
                <span className="font-mono text-[11px] text-amber-400">2</span>
                <span>You review &amp; edit it</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-slate-50 px-3.5 py-2.5 text-slate-700">
                <span className="font-mono text-[11px] text-slate-400">3</span>
                <span>Safe test send to Ethereal</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. 3-Card Transparent Cost Comparison (#costs) */}
      <section
        id="costs"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            FRUGALITY
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Engineering that{" "}
            <span className="text-[#D99B26]">punches above its price.</span>
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Tier 1 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                FoundrMap Live
              </p>
              <div className="mt-2 text-3xl font-semibold text-[#111827]">
                $0 <span className="text-sm font-normal text-slate-500">/mo</span>
              </div>
              <Link
                href="/onboarding?demo=1"
                className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#2563EB] py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Try 1-Click Demo
              </Link>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                {[
                  "200 verified Indian startups",
                  "Live DNS MX + Provider detection",
                  "3-touch open-source LLM drafts",
                  "Free custom templates & Spam-Guard",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Tier 2 (Highlighted Warm Amber) */}
          <div className="flex flex-col justify-between rounded-2xl border-2 border-[#EAB308] bg-[#FFFDF5] p-6 shadow-sm">
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                Production Scale
              </p>
              <div className="mt-2 text-3xl font-semibold text-[#111827]">
                ~$2–$8{" "}
                <span className="text-sm font-normal text-slate-500">
                  /1k founders
                </span>
              </div>
              <Link
                href="/onboarding"
                className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#2563EB] py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Open Live App
              </Link>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-700">
                {[
                  "Self-hosted Reacher Rust SMTP",
                  "Catch-all domain detection",
                  "Groq / vLLM Llama 3.3 70B",
                  ">90% gross margin at scale",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#D99B26]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Tier 3 */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xs">
            <div>
              <p className="text-sm font-semibold text-[#111827]">
                Mapped / Paid SaaS
              </p>
              <div className="mt-2 text-3xl font-semibold text-[#111827]">
                $49.99{" "}
                <span className="text-sm font-normal text-slate-500">/mo</span>
              </div>
              <a
                href="https://github.com/shaikmohammedyasin-create/foundrmap-proofr"
                target="_blank"
                rel="noreferrer"
                className="mt-5 flex w-full items-center justify-center rounded-xl border border-amber-200 bg-[#FEF9EC] py-2.5 text-xs font-semibold text-amber-950 hover:bg-[#FEF3C7]"
              >
                View GitHub Repo
              </a>
              <ul className="mt-5 space-y-2.5 text-xs text-slate-600">
                {[
                  "Closed US-only IB directory",
                  "Custom templates gated to Pro",
                  "$35–$100+/1k B2B email enrichment",
                  "No open-source self-hosting",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Expandable FAQ Accordion (#faq) */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-semibold tracking-tight text-[#111827]">
          FAQ.
        </h2>

        <div className="mt-8 divide-y divide-[#E5E7EB] rounded-2xl border border-[#E5E7EB] bg-white">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="px-5 py-4">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#111827]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Final Warm-Glow CTA Banner */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-200/60 bg-gradient-to-b from-[#FCFBF7] via-[#FEF9E7] to-[#FEF0C7] px-6 py-16 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-[#111827] sm:text-4xl">
            Start mapping Indian founders in 30 seconds.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            Upload your resume or launch the 1-click demo with zero setup.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/onboarding?demo=1"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1D4ED8] sm:w-auto"
            >
              Try 1-Click Demo
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex w-full items-center justify-center rounded-xl border border-[#E5E7EB] bg-white px-6 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50 sm:w-auto"
            >
              Upload Resume
            </Link>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[#E5E7EB] bg-[#FCFBF7] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[#111827]">
              <Compass className="h-4 w-4 text-[#2563EB]" />
              FoundrMap
            </div>
            <p>
              Built by Mohammed Yasin Shaik for Proofr · Open-Source &amp; Zero
              Paid Keys
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-medium text-slate-600">
            <Link href="/onboarding" className="hover:text-[#111827]">
              Onboarding
            </Link>
            <Link href="/discover" className="hover:text-[#111827]">
              Discover
            </Link>
            <Link href="/drafts" className="hover:text-[#111827]">
              Drafts
            </Link>
            <Link href="/pipeline" className="hover:text-[#111827]">
              Pipeline
            </Link>
            <Link href="/methodology" className="hover:text-[#111827]">
              Methodology
            </Link>
            <a
              href="https://github.com/shaikmohammedyasin-create/foundrmap-proofr"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#111827]"
            >
              GitHub Repo
            </a>
            <a href="#safety" className="hover:text-[#111827]">
              Architecture &amp; Safety
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
