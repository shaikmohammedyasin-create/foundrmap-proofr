"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import indianStartups from "@/data/indian_startups.json";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  Globe,
  Mail,
  Menu,
  Pause,
  Pencil,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";

const MARQUEE_STARTUPS = [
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

const HERO_SCENES = [
  {
    id: 0,
    badge: "Step 1 · Parse Resume",
    title: "Hey, upload your resume.",
    progress: "33%",
  },
  {
    id: 1,
    badge: "Step 2 · Rank & Verify MX",
    title: "200 Indian startup founders ranked for you",
    progress: "66%",
  },
  {
    id: 2,
    badge: "Step 3 · Grounded 4-Touch Draft",
    title: "Soham Ganatra · Composio (Bengaluru)",
    progress: "100%",
  },
] as const;

const STEPS = [
  {
    num: 1,
    title: "Add your background",
    description:
      "Upload your resume and tell us a little about what you build.",
  },
  {
    num: 2,
    title: "Find the right founders",
    description:
      "See Indian startup founders ranked by relevance, shared stack, and live MX verification.",
  },
  {
    num: 3,
    title: "Review and send emails",
    description:
      "FoundrMap uses those verified connections to write grounded 4-touch emails you review before safe test sending.",
  },
] as const;

const ECOSYSTEM_STATS = (() => {
  const cityCounts: Record<string, number> = {};
  const sectorCounts: Record<string, number> = {};
  for (const s of indianStartups as { city?: string; sector?: string[] }[]) {
    if (s.city) cityCounts[s.city] = (cityCounts[s.city] || 0) + 1;
    if (Array.isArray(s.sector)) {
      for (const sec of s.sector) {
        sectorCounts[sec] = (sectorCounts[sec] || 0) + 1;
      }
    }
  }
  const total = indianStartups.length || 200;
  const topHubs = Object.entries(cityCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([city, count]) => ({
      city,
      count,
      pct: Math.round((count / total) * 100),
    }));
  const topSectors = Object.entries(sectorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([sector, count]) => ({ sector, count }));
  return { total, topHubs, topSectors };
})();

const FAQS = [
  {
    q: "What does FoundrMap do?",
    a: "FoundrMap parses your PDF or text resume locally, ranks 200+ Indian startup founders by shared skills, projects, and domain overlap, verifies founder email patterns via a 6-layer live DNS waterfall, and drafts grounded 4-touch outreach sequences you inspect before sending.",
  },
  {
    q: "How do you find and verify non-public founder emails?",
    a: "We combine Indian startup founder pattern inference (first@domain, first.last@domain) with live DNS MX + mail-provider fingerprinting, SPF/DMARC infrastructure audits, Gravatar MD5 identity probes, and security.txt checks — with zero paid enrichment APIs.",
  },
  {
    q: "Will founders receive emails while I test the app?",
    a: "Never. Ethereal Safe Sandbox mode routes every test send to a private Ethereal preview URL and blocks direct SMTP delivery to real startup domains unless explicitly configured.",
  },
  {
    q: "Do I need paid API keys to run or evaluate it?",
    a: "No. FoundrMap runs 100% out of the box with zero paid API keys using deterministic local NLP extraction, live DNS/DoH lookups, and a 3-tier open-source LLM fallback.",
  },
  {
    q: "What happens after I generate my outreach sequence?",
    a: "You can edit all 4 touches (Initial, Day 3, Day 7, Day 14), check Spam-Guard deliverability, schedule weekly Sun–Sat sending windows into your Outbox, send safe Ethereal test previews, and track replies or coffee chats in Pipeline and Meetings.",
  },
] as const;

function FoundrMapLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width="20"
        height="18"
        viewBox="0 0 20 18"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="1"
          y="10"
          width="4.5"
          height="7"
          rx="1.2"
          fill={light ? "#FFFFFF" : "#0038FF"}
        />
        <rect
          x="7.75"
          y="5.5"
          width="4.5"
          height="11.5"
          rx="1.2"
          fill={light ? "#FFFFFF" : "#0038FF"}
          fillOpacity={light ? "0.9" : "0.85"}
        />
        <rect
          x="14.5"
          y="1"
          width="4.5"
          height="16"
          rx="1.2"
          fill={light ? "#FFFFFF" : "#0038FF"}
          fillOpacity={light ? "0.75" : "0.65"}
        />
      </svg>
      <span
        className={`font-sans text-lg font-bold lowercase tracking-tight ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        foundrmap
      </span>
    </span>
  );
}

export function MappedLanding() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroScene, setHeroScene] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroScene((prev) => (prev + 1) % HERO_SCENES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [heroPaused]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const stepAttr = entry.target.getAttribute("data-step");
            if (stepAttr) {
              setActiveStep(Number(stepAttr));
            }
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.25 }
    );

    for (const el of stepRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const currentHero = HERO_SCENES[heroScene];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* 1. DAYTIME SKY HERO + TRANSPARENT HEADER */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#1E6BFF] via-[#5EA1FF] via-60% to-[#FFFFFF]">
        {/* Subtle atmospheric cloud/sky glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.22),transparent_65%)]"
        />

        {/* Transparent Non-Sticky Header */}
        <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <Link href="/" className="focus:outline-none">
            <FoundrMapLogo light />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 text-sm font-medium text-white/90 md:flex"
          >
            <a
              href="#how-it-works"
              className="transition-colors hover:text-white"
            >
              How it works
            </a>
            <a href="#frugality" className="transition-colors hover:text-white">
              Frugality
            </a>
            <Link
              href="/onboarding?demo=1"
              className="transition-colors hover:text-white"
            >
              Live Demo
            </Link>
            <a href="#faq" className="transition-colors hover:text-white">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/onboarding"
              className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/15 md:inline-flex"
            >
              Open App
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="inline-flex items-center justify-center rounded-lg p-2 text-white hover:bg-white/15 md:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="relative z-20 mx-4 mb-4 rounded-2xl border border-white/25 bg-slate-900/90 p-4 text-sm text-white backdrop-blur-md md:hidden">
            <div className="flex flex-col gap-3">
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 font-medium"
              >
                How it works
              </a>
              <a
                href="#frugality"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 font-medium"
              >
                Frugality
              </a>
              <Link
                href="/onboarding?demo=1"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 font-medium"
              >
                Live Demo
              </Link>
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 font-medium"
              >
                FAQ
              </a>
              <Link
                href="/onboarding"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 inline-flex items-center justify-center rounded-xl bg-[#0038FF] px-4 py-2.5 font-semibold text-white"
              >
                Open App →
              </Link>
            </div>
          </div>
        )}

        {/* Hero Copy */}
        <section className="relative z-10 mx-auto max-w-4xl px-4 pb-10 pt-8 text-center sm:px-6 sm:pt-14">
          <h1 className="font-serif text-4xl font-normal leading-[1.06] tracking-tight text-white sm:text-6xl md:text-[64px]">
            AI-Powered Outreach
            <br />
            for Indian Startup
            <br />
            Recruiting
          </h1>

          <p className="mx-auto mt-5 max-w-2xl font-serif text-lg leading-relaxed text-white/95 sm:text-2xl">
            FoundrMap finds Indian startup founders relevant to you and drafts
            grounded outreach based on what you have in common.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3">
            <Link
              href="/onboarding?demo=1"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0038FF] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,56,255,0.28)] transition-all hover:bg-[#002ED6]"
            >
              <span>Try it out</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/onboarding"
              className="text-xs font-medium text-white/90 underline decoration-white/50 underline-offset-4 transition-colors hover:text-white"
            >
              or upload your resume
            </Link>
          </div>
        </section>

        {/* 2. ANIMATED INTERACTIVE HERO MOCKUP CONTAINER */}
        <section className="relative z-10 mx-auto max-w-5xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl bg-gradient-to-br from-[#DCEBFF] via-[#F2F4FF] to-[#FCECE4] p-4 shadow-[0_24px_60px_rgba(15,23,42,0.12)] sm:p-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
              {/* Mockup App Top Bar */}
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6">
                <FoundrMapLogo />
                <div className="flex items-center gap-2">
                  <span className="hidden rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-[#0038FF] sm:inline-flex">
                    {currentHero.badge}
                  </span>
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-medium text-slate-500">
                    Ethereal Sandbox
                  </span>
                </div>
              </div>

              {/* Thin #0038FF Progress Bar */}
              <div className="h-1 w-full bg-slate-100">
                <div
                  className="h-full bg-[#0038FF] transition-all duration-500"
                  style={{ width: currentHero.progress }}
                />
              </div>

              {/* Cycling Live Preview Body */}
              <div className="min-h-[270px] p-5 sm:min-h-[300px] sm:p-8">
                {heroScene === 0 && (
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-center">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#0038FF]">
                        1. Resume &amp; Context
                      </p>
                      <h2 className="mt-1 font-sans text-xl font-semibold text-slate-900 sm:text-2xl">
                        {currentHero.title}
                      </h2>
                      <div className="mt-4 rounded-xl border-2 border-dashed border-[#0038FF]/35 bg-[#F8FAFF] p-5 text-center">
                        <Upload className="mx-auto h-6 w-6 text-[#0038FF]" />
                        <p className="mt-2 text-xs font-semibold text-slate-800">
                          Aarav_Sharma_Resume.pdf
                        </p>
                        <p className="mt-0.5 text-[11px] text-emerald-700">
                          Parsed 100% locally · Zero paid API keys
                        </p>
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <p className="text-xs font-semibold text-slate-700">
                        What FoundrMap read
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[
                          "IIIT Hyderabad · B.Tech CS",
                          "TypeScript & Next.js",
                          "Python + FastAPI",
                          "Built Agentic RAG Pipeline",
                          "Backend Intern @ Fintech",
                        ].map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {heroScene === 1 && (
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#0038FF]">
                          2. People Ranked &amp; Verified
                        </p>
                        <h2 className="mt-0.5 font-sans text-lg font-semibold text-slate-900">
                          {currentHero.title}
                        </h2>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                        6-Layer MX Waterfall
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {[
                        {
                          rank: "#1",
                          name: "Soham Ganatra",
                          role: "Co-Founder & CEO",
                          company: "Composio",
                          city: "Bengaluru",
                          score: "96% Match",
                          match: "Agentic RAG + TypeScript · MX Valid (Google Workspace)",
                        },
                        {
                          rank: "#2",
                          name: "Vivek Raghavan",
                          role: "Co-Founder",
                          company: "Sarvam AI",
                          city: "Bengaluru",
                          score: "93% Match",
                          match: "LLM Infrastructure + Python · MX Valid (Google Workspace)",
                        },
                        {
                          rank: "#3",
                          name: "Ankit Sobti",
                          role: "Co-Founder & CTO",
                          company: "Postman",
                          city: "Bengaluru",
                          score: "90% Match",
                          match: "Developer Tools + APIs · MX + DMARC Verified",
                        },
                      ].map((row) => (
                        <div
                          key={row.name}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-400">
                              {row.rank}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#0038FF]">
                                {row.name}{" "}
                                <span className="font-normal text-slate-500">
                                  · {row.role}, {row.company} ({row.city})
                                </span>
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#0038FF]" />
                                {row.match}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0038FF]">
                            {row.score}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {heroScene === 2 && (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-[1.4fr_1fr]">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 text-xs">
                        <span className="font-semibold text-slate-900">
                          Subject: Agentic tooling work + Composio
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                          Spam-Guard 94/100
                        </span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        Hi Soham — I&apos;m a CS undergrad at{" "}
                        <span className="underline decoration-[#0038FF] decoration-2 underline-offset-4">
                          IIIT Hyderabad
                        </span>{" "}
                        building{" "}
                        <span className="underline decoration-[#0038FF] decoration-2 underline-offset-4">
                          Agentic RAG pipelines in TypeScript &amp; FastAPI
                        </span>
                        . Followed Composio&apos;s tool-calling SDK work and
                        would love to share a quick demo or help on integrations.
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0038FF] px-3 py-1 text-[11px] font-medium text-white">
                          <FileText className="h-3 w-3" />
                          Resume.pdf
                        </span>
                        <span className="rounded-lg bg-[#0038FF] px-3 py-1.5 text-xs font-semibold text-white">
                          Send Safe Test →
                        </span>
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                      <p className="font-semibold text-slate-900">
                        4-Touch Cadence Ready
                      </p>
                      <ul className="mt-2.5 space-y-2 text-slate-600">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0038FF]" />
                          Initial · Day 3 · Day 7 · Day 14
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0038FF]" />
                          Weekly Sun–Sat Outbox Scheduler
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#0038FF]" />
                          Ethereal Safe Preview URL
                        </li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Scene Indicator Dots */}
              <div className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50/50 py-2.5">
                {HERO_SCENES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setHeroScene(s.id)}
                    aria-label={`Preview ${s.badge}`}
                    className={`h-2 rounded-full transition-all ${
                      heroScene === s.id
                        ? "w-6 bg-[#0038FF]"
                        : "w-2 bg-slate-300 hover:bg-slate-400"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Circular Pause / Play button bottom-right */}
            <button
              type="button"
              onClick={() => setHeroPaused((p) => !p)}
              aria-label={heroPaused ? "Play preview" : "Pause preview"}
              className="absolute bottom-7 right-7 flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition-transform hover:scale-105 sm:bottom-11 sm:right-11"
            >
              {heroPaused ? (
                <Play className="h-4 w-4 text-[#0038FF]" />
              ) : (
                <Pause className="h-4 w-4 text-slate-700" />
              )}
            </button>
          </div>
        </section>
      </div>

      {/* MONOCHROME STARTUP MARQUEE */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-medium uppercase tracking-wider text-slate-400">
          Curated directory of 200 verified Indian startups including
        </p>
        <div className="relative mt-5 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent"
          />
          <div className="animate-foundrmap-marquee items-center gap-10 py-2">
            {[...MARQUEE_STARTUPS, ...MARQUEE_STARTUPS].map((name, idx) => (
              <span
                key={`${name}-${idx}`}
                className="whitespace-nowrap font-display text-base font-semibold tracking-tight text-slate-400 sm:text-lg"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. STEPS 1, 2, 3 STICKY SCROLL-LINKED SHOWCASE (#how-it-works) */}
      <section
        id="how-it-works"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[36%_64%] lg:items-start">
          {/* Left Rail with continuous track */}
          <div className="relative pl-6">
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-1.5 top-4 w-0.5 rounded-full bg-slate-200"
            />
            <div
              aria-hidden="true"
              className="absolute left-1.5 top-4 w-0.5 rounded-full bg-[#0038FF] transition-all duration-500"
              style={{
                height:
                  activeStep === 1
                    ? "30%"
                    : activeStep === 2
                    ? "64%"
                    : "94%",
              }}
            />

            <div className="space-y-4">
              {STEPS.map((step) => {
                const isActive = activeStep === step.num;
                return (
                  <button
                    key={step.num}
                    ref={(el) => {
                      stepRefs.current[step.num - 1] = el;
                    }}
                    data-step={step.num}
                    type="button"
                    onClick={() => setActiveStep(step.num)}
                    className={`w-full rounded-[20px] border p-5 text-left transition-all ${
                      isActive
                        ? "border-[#0038FF]/30 bg-gradient-to-br from-white via-white to-[#EEF2FF] shadow-[0_12px_40px_rgba(15,23,42,0.06)] opacity-100"
                        : "border-slate-200/80 bg-slate-50/70 opacity-60 hover:opacity-90"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          isActive
                            ? "bg-[#0038FF] text-white"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {step.num}
                      </span>
                      <h3 className="font-sans text-base font-semibold text-slate-900">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {step.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Pastel-Gradient Preview Stage (Sticky on lg) */}
          <div className="rounded-3xl bg-gradient-to-br from-[#DCEBFF] via-[#F2F4FF] to-[#FCECE4] p-5 shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:p-8 lg:sticky lg:top-10">
            {activeStep === 1 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-[#0038FF]">
                    Onboarding
                  </p>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-slate-800">
                    I&apos;m a CS student at{" "}
                    <span className="underline decoration-[#0038FF] decoration-2 underline-offset-4">
                      IIIT Hyderabad
                    </span>{" "}
                    building{" "}
                    <span className="underline decoration-[#0038FF] decoration-2 underline-offset-4">
                      AI developer tools &amp; TypeScript backends
                    </span>
                    .
                  </p>
                  <Link
                    href="/onboarding?demo=1"
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#0038FF] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(0,56,255,0.24)]"
                  >
                    Continue <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-900">
                    What FoundrMap read
                  </p>
                  <div className="mt-3 space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-slate-400">
                        From your resume
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                          Python + FastAPI
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
                          Next.js
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-400">
                        From your answers
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[#0038FF]">
                          Seed – Series B
                        </span>
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[#0038FF]">
                          Bengaluru / Remote
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                  <span className="text-sm font-semibold text-slate-900">
                    People
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    200 ranked for you
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {[
                    {
                      rank: 1,
                      founder: "Soham Ganatra",
                      role: "Co-Founder",
                      startup: "Composio",
                      city: "Bengaluru",
                      conn: "AI/GenAI · MX Valid · Google Workspace",
                    },
                    {
                      rank: 2,
                      founder: "Vivek Raghavan",
                      role: "Co-Founder",
                      startup: "Sarvam AI",
                      city: "Bengaluru",
                      conn: "Python + FastAPI · MX Valid · Google Workspace",
                    },
                    {
                      rank: 3,
                      founder: "Pranay Prateek",
                      role: "Co-Founder",
                      startup: "SigNoz",
                      city: "Bengaluru",
                      conn: "DevTools · SPF/DMARC Verified",
                    },
                  ].map((item) => (
                    <div
                      key={item.founder}
                      className="grid grid-cols-[24px_1fr_auto] items-center gap-3 px-5 py-3.5 text-xs"
                    >
                      <span className="font-semibold text-slate-400">
                        {item.rank}
                      </span>
                      <div>
                        <p className="font-semibold text-[#0038FF]">
                          {item.founder}{" "}
                          <span className="font-normal text-slate-600">
                            · {item.role} @ {item.startup}
                          </span>
                        </p>
                        <p className="mt-0.5 text-slate-500">{item.conn}</p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {item.city}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.35fr_1fr]">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-slate-900">
                    Subject: Built an agentic workflow demo for Composio
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-700">
                    Hi Soham, I saw your work on Composio&apos;s tool integrations
                    and wanted to reach out — at{" "}
                    <span className="underline decoration-[#0038FF] decoration-2 underline-offset-4">
                      IIIT Hyderabad
                    </span>{" "}
                    I shipped a{" "}
                    <span className="underline decoration-[#0038FF] decoration-2 underline-offset-4">
                      TypeScript + FastAPI agentic RAG project
                    </span>
                    . Open to a 10-min chat this week?
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0038FF] px-2.5 py-1 text-[11px] font-medium text-white">
                      <FileText className="h-3 w-3" />
                      Resume.pdf
                    </span>
                    <span className="rounded-lg bg-[#0038FF] px-3 py-1.5 text-[11px] font-semibold text-white">
                      Schedule / Safe Test Send
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                  <p className="text-sm font-semibold text-slate-900">
                    Soham Ganatra
                  </p>
                  <p className="text-xs text-slate-500">
                    Co-Founder at Composio · Bengaluru
                  </p>
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <span className="h-2 w-2 rounded-full bg-[#0038FF]" />
                      Agentic RAG +3 shared tags
                    </div>
                    <div className="flex items-center gap-2 text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      90/100 Deliverability
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. DIRECTORY STATS CARD */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-[20px] border border-slate-200/70 bg-gradient-to-br from-white via-white to-[#EEF2FF] p-8 shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
            {/* Indian Startup Ecosystem Breakdown */}
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0038FF]">
                  Indian Startup Ecosystem Breakdown
                </p>
                <span className="text-[11px] font-medium text-slate-500">
                  {ECOSYSTEM_STATS.total} startups
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                {ECOSYSTEM_STATS.topHubs.map((hub) => (
                  <div key={hub.city} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">
                        {hub.city}
                      </span>
                      <span className="text-slate-500">
                        {hub.count} ({hub.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#0038FF]"
                        style={{ width: `${Math.max(hub.pct, 6)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {ECOSYSTEM_STATS.topSectors.map((sec) => (
                  <span
                    key={sec.sector}
                    className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {sec.sector} · {sec.count}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:text-right">
              <h2 className="font-serif text-3xl font-normal leading-tight text-slate-900 sm:text-4xl">
                Indian startup founders across AI, DevTools &amp; Fintech,
                ranked against your background
              </h2>
              <div className="mt-8 flex flex-wrap gap-10 lg:justify-end">
                <div>
                  <p className="font-serif text-4xl text-slate-900 sm:text-5xl">
                    200+
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    curated founders
                  </p>
                </div>
                <div>
                  <p className="font-serif text-4xl text-slate-900 sm:text-5xl">
                    165
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    active YC India startups synced via yc-oss/api
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FRUGALITY & COST CARD (#frugality) */}
      <section
        id="frugality"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="rounded-[20px] border border-slate-200/70 bg-gradient-to-br from-white via-white to-[#EEF2FF] p-6 shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:p-12">
          <h2 className="font-serif text-3xl font-normal text-slate-900 sm:text-4xl">
            Open &amp; Frugal
          </h2>

          <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[#0038FF] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <span className="font-sans text-lg font-semibold text-slate-900">
                FoundrMap
              </span>
              <span className="font-serif text-3xl text-slate-900">
                $0 <span className="font-sans text-xs text-slate-500">/ month</span>
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              Zero paid API keys required. ~$1.50–$4.50 per 1,000 founders at
              production scale (vs. $49.99/mo closed SaaS).
            </p>

            <ul className="mt-6 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Pencil className="mt-0.5 h-4 w-4 shrink-0 text-[#0038FF]" />
                <div>
                  <p className="font-semibold text-slate-900">
                    4-Touch Grounded Sequences
                  </p>
                  <p className="text-xs text-slate-600">
                    Initial, Day 3, Day 7 &amp; Day 14 drafts with zero
                    hallucinations.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#0038FF]" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Live 6-Layer Email Discovery
                  </p>
                  <p className="text-xs text-slate-600">
                    Live DNS MX, Provider, SPF/DMARC, Gravatar MD5 &amp; Test Any
                    Domain.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#0038FF]" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Free Custom Templates &amp; Spam-Guard
                  </p>
                  <p className="text-xs text-slate-600">
                    Variable templates + real-time cliche &amp; word-count
                    checks.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-[#0038FF]" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Outreach Pipeline &amp; Weekly Scheduler
                  </p>
                  <p className="text-xs text-slate-600">
                    Track drafts, schedules, Ethereal test sends &amp; coffee
                    chats.
                  </p>
                </div>
              </li>
            </ul>

            <Link
              href="/onboarding?demo=1"
              className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#0038FF] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,56,255,0.28)] transition-colors hover:bg-[#002ED6]"
            >
              Get started
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FAQ ACCORDION (#faq) */}
      <section
        id="faq"
        className="mx-auto max-w-6xl px-4 py-10 pb-20 sm:px-6 lg:px-8"
      >
        <div className="rounded-[20px] border border-slate-200/70 bg-gradient-to-br from-white via-white to-[#EEF2FF] p-6 shadow-[0_12px_40px_rgba(15,23,42,0.06)] sm:p-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[40%_60%]">
            <div>
              <h2 className="font-serif text-4xl font-normal text-slate-900 sm:text-5xl">
                Questions
              </h2>
            </div>

            <div className="divide-y divide-slate-200/80">
              {FAQS.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={item.q} className="py-4 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="font-sans text-sm font-semibold text-slate-900 sm:text-base">
                        {item.q}
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-transform duration-200 ${
                          isOpen ? "rotate-45" : ""
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 pr-10 text-sm leading-relaxed text-slate-600">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. MIDNIGHT-SKY FINAL CTA & MINIMAL SINGLE-ROW FOOTER */}
      <footer className="bg-gradient-to-b from-[#FFFFFF] via-[#1B2B4B] via-35% to-[#0B1224] pt-20 text-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <div className="mx-auto mb-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
            <Sparkles className="h-3.5 w-3.5" />
            Ready in 30 seconds · Ethereal Safe Sandbox
          </div>
          <h2 className="font-serif text-4xl font-normal leading-tight text-white sm:text-5xl">
            Upload your resume and see your map.
          </h2>
          <div className="mt-8">
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0038FF] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,56,255,0.4)] transition-colors hover:bg-[#002ED6]"
            >
              <span>Get started</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-xs text-[#A3B3D6] sm:flex-row sm:px-6 lg:px-8">
            <Link href="/" className="focus:outline-none">
              <FoundrMapLogo light />
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-6">
              <a href="#how-it-works" className="hover:text-white">
                How it works
              </a>
              <a href="#frugality" className="hover:text-white">
                Frugality
              </a>
              <Link href="/discover" className="hover:text-white">
                Live App
              </Link>
              <a
                href="https://github.com/shaikmohammedyasin-create/foundrmap-proofr"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                GitHub Repo
              </a>
              <a href="#faq" className="hover:text-white">
                FAQ
              </a>
            </div>

            <p className="text-center sm:text-right">
              Built by Mohammed Yasin Shaik for Proofr · 2026
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
