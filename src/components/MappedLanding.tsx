"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import indianStartups from "@/data/indian_startups.json";
import {
  ArrowRight,
  BarChart3,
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
  Volume2,
  VolumeX,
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
          fill={light ? "#E5B24E" : "#C88A1E"}
        />
        <rect
          x="7.75"
          y="5.5"
          width="4.5"
          height="11.5"
          rx="1.2"
          fill={light ? "#E5B24E" : "#C88A1E"}
          fillOpacity="0.88"
        />
        <rect
          x="14.5"
          y="1"
          width="4.5"
          height="16"
          rx="1.2"
          fill={light ? "#E5B24E" : "#C88A1E"}
          fillOpacity="0.72"
        />
      </svg>
      <span
        className={`font-sans text-lg font-bold lowercase tracking-tight ${
          light ? "text-white" : "text-[#111827]"
        }`}
      >
        foundrmap
      </span>
    </span>
  );
}

export function MappedLanding() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPaused, setVideoPaused] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const toggleMute = () => {
    const nextMuted = !videoMuted;
    setVideoMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (!nextMuted && videoRef.current.paused) {
        void videoRef.current.play();
        setVideoPaused(false);
      }
    }
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setVideoPaused(false);
    } else {
      vid.pause();
      setVideoPaused(true);
    }
  };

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

  return (
    <div className="min-h-screen bg-[#FCFBF7] text-[#111827]">
      {/* 1. DARK OBSIDIAN EDITORIAL HERO + TRANSPARENT HEADER */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#0C0F16] via-[#151923] via-60% to-[#FCFBF7]">
        {/* Subtle warm editorial gold ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_top,rgba(229,178,78,0.16),transparent_62%)]"
        />

        {/* Transparent Non-Sticky Header */}
        <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <Link href="/" className="focus:outline-none">
            <FoundrMapLogo light />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-8 text-sm font-medium text-stone-300 md:flex"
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
              className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/10 md:inline-flex"
            >
              Open App
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="inline-flex items-center justify-center rounded-lg p-2 text-white hover:bg-white/10 md:hidden"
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
          <div className="relative z-20 mx-4 mb-4 rounded-2xl border border-white/15 bg-[#151923]/95 p-4 text-sm text-white backdrop-blur-md md:hidden">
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
                className="mt-1 inline-flex items-center justify-center rounded-xl bg-white px-4 py-2.5 font-semibold text-[#111827]"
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
            <span className="text-[#E5B24E]">for Indian Startup</span>
            <br />
            Recruiting
          </h1>

          <p className="mx-auto mt-5 max-w-2xl font-serif text-lg leading-relaxed text-stone-200 sm:text-2xl">
            FoundrMap finds Indian startup founders relevant to you and drafts
            grounded outreach based on what you have in common.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3">
            <Link
              href="/onboarding?demo=1"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#111827] shadow-[0_10px_30px_rgba(0,0,0,0.35)] ring-1 ring-[#E5B24E]/40 transition-all hover:bg-[#FEF7E6]"
            >
              <span>Try it out</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/onboarding"
              className="text-xs font-medium text-stone-300 underline decoration-stone-400/60 underline-offset-4 transition-colors hover:text-white"
            >
              or upload your resume
            </Link>
          </div>
        </section>

        {/* 2. INTERACTIVE VIDEO SHOWCASE PLAYER */}
        <section className="relative z-10 mx-auto max-w-5xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl border border-[#E7E5DF] bg-gradient-to-br from-[#F7F3E8] via-[#FCFBF7] to-[#F3ECE0] p-4 shadow-2xl sm:p-8">
            <div className="overflow-hidden rounded-2xl border border-[#E7E5DF] bg-white shadow-sm">
              {/* Minimal Window Bar */}
              <div className="flex items-center justify-between border-b border-[#E7E5DF] px-4 py-3 sm:px-6">
                <FoundrMapLogo />
                <span className="rounded-full border border-[#F2D694] bg-[#FEF7E6] px-2.5 py-0.5 text-[11px] font-medium text-[#784F0B]">
                  48s Product Walkthrough
                </span>
              </div>

              {/* Embedded Video Player with Floating Controls */}
              <div className="relative bg-[#0C0F16]">
                <video
                  ref={videoRef}
                  src="/foundrmap-demo.mp4"
                  autoPlay
                  muted={videoMuted}
                  loop
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full rounded-b-2xl object-cover"
                />

                {/* Floating Bottom-Right Controls */}
                <div className="absolute bottom-3 right-3 flex items-center gap-2 sm:bottom-4 sm:right-4">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={
                      videoMuted ? "Unmute Voiceover" : "Mute Voiceover"
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#111827]/85 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#111827]"
                  >
                    {videoMuted ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5 text-[#E5B24E]" />
                        <span>Unmute Voiceover</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5 text-[#E5B24E]" />
                        <span>Mute</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={videoPaused ? "Play video" : "Pause video"}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#111827]/85 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#111827]"
                  >
                    {videoPaused ? (
                      <Play className="h-3.5 w-3.5 text-[#E5B24E]" />
                    ) : (
                      <Pause className="h-3.5 w-3.5 text-white" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-[#57534E]">
            Prefer to click through yourself?{" "}
            <Link
              href="/onboarding?demo=1"
              className="font-semibold text-[#111827] underline decoration-[#C88A1E] underline-offset-4 hover:text-[#A16B12]"
            >
              Launch 1-Click Interactive Demo →
            </Link>
          </p>
        </section>
      </div>

      {/* MONOCHROME STARTUP MARQUEE */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-medium uppercase tracking-wider text-[#78716C]">
          Curated directory of 200 verified Indian startups including
        </p>
        <div className="relative mt-5 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#FCFBF7] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#FCFBF7] to-transparent"
          />
          <div className="animate-foundrmap-marquee items-center gap-10 py-2">
            {[...MARQUEE_STARTUPS, ...MARQUEE_STARTUPS].map((name, idx) => (
              <span
                key={`${name}-${idx}`}
                className="whitespace-nowrap font-display text-base font-semibold tracking-tight text-[#78716C] sm:text-lg"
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
              className="absolute bottom-4 left-1.5 top-4 w-0.5 rounded-full bg-[#E7E5DF]"
            />
            <div
              aria-hidden="true"
              className="absolute left-1.5 top-4 w-0.5 rounded-full bg-[#C88A1E] transition-all duration-500"
              style={{
                height:
                  activeStep === 1 ? "30%" : activeStep === 2 ? "64%" : "94%",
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
                        ? "border-[#C88A1E]/40 bg-gradient-to-br from-white via-white to-[#FAF6EC] opacity-100 shadow-[0_12px_40px_rgba(17,24,39,0.06)]"
                        : "border-[#E7E5DF] bg-[#F5F2EB]/60 opacity-65 hover:opacity-90"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          isActive
                            ? "bg-[#C88A1E] text-white"
                            : "bg-[#E7E5DF] text-[#57534E]"
                        }`}
                      >
                        {step.num}
                      </span>
                      <h3 className="font-sans text-base font-semibold text-[#111827]">
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                      {step.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Warm Ivory-to-Champagne-Sand Preview Stage */}
          <div className="rounded-3xl border border-[#E7E5DF] bg-gradient-to-br from-[#F7F3E8] via-[#FCFBF7] to-[#F3ECE0] p-5 shadow-[0_12px_40px_rgba(17,24,39,0.06)] sm:p-8 lg:sticky lg:top-10">
            {activeStep === 1 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-[#A16B12]">
                    Onboarding
                  </p>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-[#111827]">
                    I&apos;m a CS student at{" "}
                    <span className="underline decoration-[#C88A1E] decoration-2 underline-offset-4">
                      IIIT Hyderabad
                    </span>{" "}
                    building{" "}
                    <span className="underline decoration-[#C88A1E] decoration-2 underline-offset-4">
                      AI developer tools &amp; TypeScript backends
                    </span>
                    .
                  </p>
                  <Link
                    href="/onboarding?demo=1"
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937]"
                  >
                    Continue <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-[#111827]">
                    What FoundrMap read
                  </p>
                  <div className="mt-3 space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-[#78716C]">
                        From your resume
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-[#E7E5DF] bg-[#F5F2EB] px-2.5 py-1 text-[#111827]">
                          Python + FastAPI
                        </span>
                        <span className="rounded-full border border-[#E7E5DF] bg-[#F5F2EB] px-2.5 py-1 text-[#111827]">
                          Next.js
                        </span>
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-[#78716C]">
                        From your answers
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <span className="rounded-full border border-[#F2D694] bg-[#FEF7E6] px-2.5 py-1 font-medium text-[#784F0B]">
                          Seed – Series B
                        </span>
                        <span className="rounded-full border border-[#F2D694] bg-[#FEF7E6] px-2.5 py-1 font-medium text-[#784F0B]">
                          Bengaluru / Remote
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="overflow-hidden rounded-2xl border border-[#E7E5DF] bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-[#E7E5DF] px-5 py-3.5">
                  <span className="text-sm font-semibold text-[#111827]">
                    People
                  </span>
                  <span className="text-xs font-medium text-[#57534E]">
                    200 ranked for you
                  </span>
                </div>
                <div className="divide-y divide-[#E7E5DF]">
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
                      <span className="font-semibold text-[#78716C]">
                        {item.rank}
                      </span>
                      <div>
                        <p className="font-semibold text-[#111827]">
                          {item.founder}{" "}
                          <span className="font-normal text-[#57534E]">
                            · {item.role} @ {item.startup}
                          </span>
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[#57534E]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C88A1E]" />
                          {item.conn}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#F5F2EB] px-2.5 py-0.5 text-[11px] font-medium text-[#57534E]">
                        {item.city}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.35fr_1fr]">
                <div className="rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-sm">
                  <p className="text-xs font-semibold text-[#111827]">
                    Subject: Built an agentic workflow demo for Composio
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
                    Hi Soham, I saw your work on Composio&apos;s tool
                    integrations and wanted to reach out — at{" "}
                    <span className="text-[#111827] underline decoration-[#C88A1E] decoration-2 underline-offset-4">
                      IIIT Hyderabad
                    </span>{" "}
                    I shipped a{" "}
                    <span className="text-[#111827] underline decoration-[#C88A1E] decoration-2 underline-offset-4">
                      TypeScript + FastAPI agentic RAG project
                    </span>
                    . Open to a 10-min chat this week?
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#F2D694] bg-[#FEF7E6] px-2.5 py-1 text-[11px] font-medium text-[#784F0B]">
                      <FileText className="h-3 w-3" />
                      Resume.pdf
                    </span>
                    <span className="rounded-lg bg-[#111827] px-3 py-1.5 text-[11px] font-semibold text-white">
                      Schedule / Safe Test Send
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-sm">
                  <p className="text-sm font-semibold text-[#111827]">
                    Soham Ganatra
                  </p>
                  <p className="text-xs text-[#57534E]">
                    Co-Founder at Composio · Bengaluru
                  </p>
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-[#111827]">
                      <span className="h-2 w-2 rounded-full bg-[#C88A1E]" />
                      Agentic RAG +3 shared tags
                    </div>
                    <div className="flex items-center gap-2 font-medium text-[#059669]">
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
        <div className="rounded-[20px] border border-[#E7E5DF] bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#FAF6EC] p-8 shadow-[0_12px_40px_rgba(17,24,39,0.05)] sm:p-12">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
            {/* Indian Startup Ecosystem Breakdown */}
            <div className="rounded-2xl border border-[#E7E5DF] bg-white/95 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
                  Indian Startup Ecosystem Breakdown
                </p>
                <span className="text-[11px] font-medium text-[#78716C]">
                  {ECOSYSTEM_STATS.total} startups
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                {ECOSYSTEM_STATS.topHubs.map((hub) => (
                  <div key={hub.city} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#111827]">
                        {hub.city}
                      </span>
                      <span className="text-[#57534E]">
                        {hub.count} ({hub.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F5F2EB]">
                      <div
                        className="h-full rounded-full bg-[#C88A1E]"
                        style={{ width: `${Math.max(hub.pct, 6)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E7E5DF] pt-3">
                {ECOSYSTEM_STATS.topSectors.map((sec) => (
                  <span
                    key={sec.sector}
                    className="rounded-full border border-[#E7E5DF] bg-[#F5F2EB] px-2.5 py-0.5 text-[11px] font-medium text-[#57534E]"
                  >
                    {sec.sector} · {sec.count}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:text-right">
              <h2 className="font-serif text-3xl font-normal leading-tight text-[#111827] sm:text-4xl">
                Indian startup founders across AI, DevTools &amp; Fintech,
                ranked against your background
              </h2>
              <div className="mt-8 flex flex-wrap gap-10 lg:justify-end">
                <div>
                  <p className="font-serif text-4xl text-[#111827] sm:text-5xl">
                    200+
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#57534E]">
                    curated founders
                  </p>
                </div>
                <div>
                  <p className="font-serif text-4xl text-[#C88A1E] sm:text-5xl">
                    165
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#57534E]">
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
        <div className="rounded-[20px] border border-[#E7E5DF] bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#FAF6EC] p-6 shadow-[0_12px_40px_rgba(17,24,39,0.05)] sm:p-12">
          <h2 className="font-serif text-3xl font-normal text-[#111827] sm:text-4xl">
            Open &amp; Frugal
          </h2>

          <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[#C88A1E] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-baseline justify-between border-b border-[#E7E5DF] pb-4">
              <span className="font-sans text-lg font-semibold text-[#111827]">
                FoundrMap
              </span>
              <span className="font-serif text-3xl text-[#111827]">
                $0{" "}
                <span className="font-sans text-xs text-[#57534E]">
                  / month
                </span>
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
              Zero paid API keys required. ~$1.50–$4.50 per 1,000 founders at
              production scale (vs. $49.99/mo closed SaaS).
            </p>

            <ul className="mt-6 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Pencil className="mt-0.5 h-4 w-4 shrink-0 text-[#C88A1E]" />
                <div>
                  <p className="font-semibold text-[#111827]">
                    4-Touch Grounded Sequences
                  </p>
                  <p className="text-xs text-[#57534E]">
                    Initial, Day 3, Day 7 &amp; Day 14 drafts with zero
                    hallucinations.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#C88A1E]" />
                <div>
                  <p className="font-semibold text-[#111827]">
                    Live 6-Layer Email Discovery
                  </p>
                  <p className="text-xs text-[#57534E]">
                    Live DNS MX, Provider, SPF/DMARC, Gravatar MD5 &amp; Test
                    Any Domain.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C88A1E]" />
                <div>
                  <p className="font-semibold text-[#111827]">
                    Free Custom Templates &amp; Spam-Guard
                  </p>
                  <p className="text-xs text-[#57534E]">
                    Variable templates + real-time cliche &amp; word-count
                    checks.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-[#C88A1E]" />
                <div>
                  <p className="font-semibold text-[#111827]">
                    Outreach Pipeline &amp; Weekly Scheduler
                  </p>
                  <p className="text-xs text-[#57534E]">
                    Track drafts, schedules, Ethereal test sends &amp; coffee
                    chats.
                  </p>
                </div>
              </li>
            </ul>

            <Link
              href="/onboarding?demo=1"
              className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#111827] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1F2937]"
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
        <div className="rounded-[20px] border border-[#E7E5DF] bg-gradient-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#FAF6EC] p-6 shadow-[0_12px_40px_rgba(17,24,39,0.05)] sm:p-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[40%_60%]">
            <div>
              <h2 className="font-serif text-4xl font-normal text-[#111827] sm:text-5xl">
                Questions
              </h2>
            </div>

            <div className="divide-y divide-[#E7E5DF]">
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
                      <span className="font-sans text-sm font-semibold text-[#111827] sm:text-base">
                        {item.q}
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-transform duration-200 ${
                          isOpen
                            ? "rotate-45 bg-[#FEF7E6] text-[#A16B12]"
                            : "bg-[#F5F2EB] text-[#57534E]"
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                    {isOpen && (
                      <p className="mt-2.5 pr-10 text-sm leading-relaxed text-[#57534E]">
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

      {/* 7. DEEP OBSIDIAN FINAL CTA & MINIMAL SINGLE-ROW FOOTER */}
      <footer className="bg-gradient-to-b from-[#FCFBF7] via-[#151923] via-35% to-[#0C0F16] pt-20 text-white">
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(229,178,78,0.12),transparent_65%)]"
          />
          <div className="relative z-10">
            <div className="mx-auto mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#E5B24E]/30 bg-white/10 px-3 py-1 text-xs font-medium text-[#F2D694]">
              <Sparkles className="h-3.5 w-3.5" />
              Ready in 30 seconds · Ethereal Safe Sandbox
            </div>
            <h2 className="font-serif text-4xl font-normal leading-tight text-white sm:text-5xl">
              Upload your resume and see your map.
            </h2>
            <div className="mt-8">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#111827] shadow-[0_10px_30px_rgba(0,0,0,0.4)] ring-1 ring-[#E5B24E]/40 transition-colors hover:bg-[#FEF7E6]"
              >
                <span>Get started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-xs text-[#A8A29E] sm:flex-row sm:px-6 lg:px-8">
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
