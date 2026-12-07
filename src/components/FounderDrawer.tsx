"use client";

import React, { useEffect, useState } from "react";
import {
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { EmailWaterfallCard } from "@/components/EmailWaterfallCard";
import { loadMeetings, saveMeetings } from "@/lib/storage";
import { useToast } from "@/components/ToastProvider";
import type { MxVerificationResult } from "@/lib/email-patterns";
import type { MatchedFounder } from "@/types";

interface FounderDrawerProps {
  match: MatchedFounder | null;
  cachedMx?: MxVerificationResult | null;
  onMxVerified?: (founderId: string, res: MxVerificationResult) => void;
  onClose: () => void;
  onDraftEmail: (match: MatchedFounder) => void;
}

export function FounderDrawer({
  match,
  cachedMx,
  onMxVerified,
  onClose,
  onDraftEmail,
}: FounderDrawerProps) {
  const { toast } = useToast();
  const [mxResult, setMxResult] = useState<MxVerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  useEffect(() => {
    setMxResult(cachedMx ?? null);
    setVerifyError(null);
    setIsVerifying(false);
  }, [match?.founder.id, cachedMx]);

  if (!match) return null;
  const { founder, score, scoreBreakdown, sharedTech } = match;

  const handleVerifyMx = async () => {
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domain: founder.domain,
          founderName: founder.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      const typed = data as MxVerificationResult;
      setMxResult(typed);
      onMxVerified?.(founder.id, typed);
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : "MX verification failed"
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const breakdownRows = [
    { label: "Tech Stack Overlap", value: scoreBreakdown.techStackOverlap, max: 35 },
    { label: "Domain Alignment", value: scoreBreakdown.domainAlignment, max: 30 },
    { label: "Background & Interests", value: scoreBreakdown.backgroundMatch, max: 20 },
    { label: "Hiring & Stage Signal", value: scoreBreakdown.hiringAndStageSignal, max: 15 },
  ];

  const patternsToShow = mxResult?.candidates ?? founder.emailPatterns;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/25 backdrop-blur-[1px]">
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full flex-col border-l border-slate-200 bg-white shadow-2xl sm:max-w-lg">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">
                {founder.name}
              </h2>
              <span className="rounded-full bg-[#FEF7E6] px-2.5 py-0.5 text-xs font-semibold text-[#784F0B]">
                {score} / 100 Match
              </span>
              {founder.isHiring && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                  Hiring
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm text-slate-600">
              {founder.role} at{" "}
              <a
                href={founder.companyWebsite}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#A16B12] hover:underline"
              >
                {founder.company}
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {founder.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5" />
                {founder.stage}
              </span>
              {founder.linkedinUrl && (
                <a
                  href={founder.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#A16B12] hover:underline"
                >
                  LinkedIn
                </a>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Shared Connections Breakdown */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Shared Connections Breakdown
            </h3>
            <div className="mt-3 space-y-2.5">
              {breakdownRows.map((row) => {
                const pct = Math.round((row.value / row.max) * 100);
                return (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {row.label}
                      </span>
                      <span className="font-mono text-slate-500">
                        {row.value}/{row.max}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#C88A1E] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Company & Recent Hook */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Company Overview & Public Hook
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">
              {founder.oneLiner}
            </p>
            <div className="rounded-lg border border-[#F2D694] bg-[#FEF7E6]/70 p-3 text-xs leading-relaxed text-slate-800">
              <span className="inline-flex items-center gap-1 font-semibold text-[#784F0B]">
                <Sparkles className="h-3.5 w-3.5" />
                Recent Verifiable Hook:
              </span>{" "}
              {founder.recentHook}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {founder.techStack.map((tech) => {
                const isShared = sharedTech.includes(tech);
                return (
                  <span
                    key={tech}
                    className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                      isShared
                        ? "border-[#C88A1E] bg-[#FEF7E6] text-[#784F0B]"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {tech}
                    {isShared ? " ✓" : ""}
                  </span>
                );
              })}
            </div>
          </section>

          {/* Background: Experience & Education */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-3.5">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                Past Companies
              </h4>
              <ul className="mt-2 space-y-1 text-xs text-slate-600">
                {founder.pastCompanies.map((c) => (
                  <li key={c}>• {c}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-200 p-3.5">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                Education
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {founder.education.map((ed, i) => (
                  <li key={i}>
                    <div className="font-medium text-slate-800">
                      {ed.institution}
                    </div>
                    <div className="text-slate-500">
                      {ed.degree} {ed.gradYear ? `(${ed.gradYear})` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Interests */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Founder Focus & Interests
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {founder.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700"
                >
                  {interest}
                </span>
              ))}
            </div>
          </section>

          {/* Email Discovery & Live DNS MX Verification Widget */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                  <Mail className="h-3.5 w-3.5 text-[#A16B12]" />
                  Email Discovery & DNS MX Check
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Domain: <span className="font-mono">{founder.domain}</span> •
                  $0 local MX check
                </p>
              </div>
              <button
                type="button"
                disabled={isVerifying}
                onClick={handleVerifyMx}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
              >
                {isVerifying ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 text-[#A16B12]" />
                )}
                Verify Domain MX
              </button>
            </div>

            {!mxResult && (
              <div className="mt-3 space-y-1.5">
                {patternsToShow.map((cand) => (
                  <div
                    key={cand.email}
                    className="flex items-center justify-between rounded-md border border-slate-100 bg-slate-50/70 px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-mono text-slate-800">{cand.email}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">
                        {cand.pattern}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          cand.confidence === "High"
                            ? "bg-emerald-50 text-emerald-700"
                            : cand.confidence === "Medium"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {cand.confidence}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {verifyError && (
              <p className="mt-2 text-xs text-red-600">{verifyError}</p>
            )}

            {mxResult && (
              <div className="mt-3">
                <EmailWaterfallCard result={mxResult} />
              </div>
            )}
          </section>
        </div>

        {/* Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <span className="text-xs text-slate-500">
            Source: {founder.source}
            {founder.verifiedAt ? ` • Verified ${founder.verifiedAt}` : ""}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const existing = loadMeetings();
                const already = existing.some(
                  (m) => m.founderId === founder.id && m.status === "Upcoming"
                );
                if (!already) {
                  const nextDate = new Date(Date.now() + 3 * 86400000)
                    .toISOString()
                    .slice(0, 10);
                  saveMeetings([
                    ...existing,
                    {
                      id: `mtg-${founder.id}-${Date.now()}`,
                      founderId: founder.id,
                      founderName: founder.name,
                      company: founder.company,
                      role: founder.role,
                      date: nextDate,
                      time: "4:00 PM IST",
                      notes: founder.recentHook,
                      status: "Upcoming",
                    },
                  ]);
                }
                toast(`Booked coffee chat with ${founder.name} in Meetings`);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5DF] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Calendar className="h-3.5 w-3.5 text-[#A16B12]" />
              Book Coffee Chat
            </button>
            <button
              type="button"
              onClick={() => onDraftEmail(match)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1F2937]"
            >
              <Mail className="h-3.5 w-3.5" />
              Draft Personalized Email
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
