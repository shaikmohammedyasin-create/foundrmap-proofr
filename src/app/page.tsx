import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  Mail,
  ShieldCheck,
  Sparkles,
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

const BEYOND_MAPPED_FEATURES = [
  {
    icon: ShieldCheck,
    title: "Live DNS MX + Provider Fingerprinting ($0)",
    description:
      "Auto-detects Google Workspace, Microsoft 365, and Zoho Mail from live MX records with a DNS-over-HTTPS fallback.",
  },
  {
    icon: Mail,
    title: "3-Touch Follow-Up Sequences",
    description:
      "Initial note, Day 3 bump, and Day 7 close-the-loop drafts grounded strictly in verified resume and founder facts.",
  },
  {
    icon: Zap,
    title: "Real-Time Spam-Guard Meter",
    description:
      "Instant client-side checks for word count, subject length (<= 60 chars), fact grounding, and generic AI cliches.",
  },
  {
    icon: Cpu,
    title: "Free Custom Templates & 3-Tier Open-Source AI",
    description:
      "Reusable variable templates (free, not $49.99/mo) powered by Ollama, Groq Open-Source LLM, or Zero-Key Grounded fallback.",
  },
];

export default function LandingPage() {
  return (
    <div className="space-y-16 pb-12 pt-4 sm:space-y-20 sm:pt-8">
      {/* Hero Section */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-medium text-slate-700">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
          Open-Source · Zero Paid API Keys · 40 Verified Indian Startups
        </div>

        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1]">
          AI-Powered Cold Outreach for Indian Startup Founders
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          FoundrMap matches your real background with Indian startup founders,
          verifies domain MX records live, and drafts grounded 3-touch emails
          you review before sending.
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/onboarding"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:w-auto"
          >
            Upload Resume &amp; Start
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/onboarding?demo=1"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:w-auto"
          >
            <Sparkles className="h-4 w-4 text-blue-600" />
            Try 1-Click Interactive Demo
          </Link>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Safe Sandbox Mode enabled — test sends route to Ethereal Preview,
          never to real founders.
        </p>
      </section>

      {/* Ecosystem Strip */}
      <section className="border-y border-slate-200 bg-slate-50/50 py-6">
        <p className="text-center text-xs font-medium uppercase tracking-wider text-slate-500">
          Curated directory of 40 high-signal Indian startups including
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 px-2">
          {ECOSYSTEM_STARTUPS.map((name) => (
            <span
              key={name}
              className="text-sm font-semibold tracking-tight text-slate-700"
            >
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* Mapped-Style 3-Step Visual Flow */}
      <section className="space-y-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            How It Works
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            From resume to verified outreach in 3 focused steps
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Step 01 Preview */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Step 01
              </span>
              <h3 className="mt-1 text-base font-semibold text-slate-900">
                Add your background
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Parse your PDF locally and review every extracted fact before
                matching.
              </p>
            </div>

            <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-xs text-slate-800">
                <FileText className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="truncate font-medium">
                  Aarav_Sharma_Resume_2026.pdf
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800">
                  Next.js + Python
                </span>
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  Agentic RAG
                </span>
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  IIIT Hyderabad
                </span>
              </div>
            </div>
          </div>

          {/* Step 02 Preview */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Step 02
              </span>
              <h3 className="mt-1 text-base font-semibold text-slate-900">
                Find &amp; verify the right founders
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Ranked by hybrid TF-IDF + stack overlap with live $0 DNS MX
                checks.
              </p>
            </div>

            <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    #1 Soham Ganatra · Composio
                  </span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    95
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    MX Valid · Google Workspace
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    #2 Mukund Jha · Emergent
                  </span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    90
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                    AI/GenAI Focus
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Step 03 Preview */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Step 03
              </span>
              <h3 className="mt-1 text-base font-semibold text-slate-900">
                Review 3-touch drafts &amp; safe test-send
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Edit Initial, Day 3, and Day 7 touches with live Spam-Guard and
                Ethereal preview.
              </p>
            </div>

            <div className="mt-4 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="grid grid-cols-3 gap-1 rounded-md border border-slate-200 bg-white p-1 text-center text-[11px] font-semibold">
                <span className="rounded bg-blue-50 py-1 text-blue-700">
                  Initial
                </span>
                <span className="py-1 text-slate-500">Day 3</span>
                <span className="py-1 text-slate-500">Day 7</span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-blue-100 bg-blue-50/70 px-2.5 py-1.5 text-[11px] font-medium text-blue-900">
                <span>4 Grounded Facts Used</span>
                <span className="text-emerald-700">100w · Zero Cliches</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Ethereal Sandbox Preview Ready
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why FoundrMap Goes Beyond Mapped */}
      <section className="space-y-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Beyond Mapped
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Built for trust, zero cost, and zero hallucinations
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {BEYOND_MAPPED_FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Box */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50/80 px-6 py-10 text-center">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
          Ready to see your top Indian startup matches?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
          Start with your own PDF resume or load the 1-click student demo in
          seconds.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/onboarding"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 sm:w-auto"
          >
            Launch FoundrMap
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/onboarding?demo=1"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:w-auto"
          >
            Try 1-Click Demo
          </Link>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
        <span>
          FoundrMap — Open-source AI cold outreach for Indian startups.
        </span>
        <div className="flex flex-wrap items-center gap-5">
          <a
            href="https://github.com/shaikmohammedyasin-create/foundrmap-proofr"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-slate-600 hover:text-slate-900 hover:underline"
          >
            GitHub Repo
          </a>
          <Link
            href="/onboarding"
            className="font-medium text-slate-600 hover:text-slate-900 hover:underline"
          >
            Start App
          </Link>
          <Link
            href="/discover"
            className="font-medium text-slate-600 hover:text-slate-900 hover:underline"
          >
            Architecture &amp; Safety
          </Link>
        </div>
      </footer>
    </div>
  );
}
