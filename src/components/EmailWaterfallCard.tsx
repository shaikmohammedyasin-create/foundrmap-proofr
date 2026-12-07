"use client";

import React from "react";
import { CheckCircle2, Info, ShieldCheck, XCircle } from "lucide-react";
import type { MxVerificationResult } from "@/lib/email-patterns";

export function EmailWaterfallCard({
  result,
}: {
  result: MxVerificationResult;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
      {/* Top Bar: Deliverability Score + MX Valid & Provider */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              result.deliverabilityScore >= 75
                ? "bg-[#111827] text-white"
                : result.deliverabilityScore >= 50
                  ? "bg-[#FEF7E6] text-[#784F0B] ring-1 ring-[#F2D694]"
                  : "bg-slate-200 text-slate-700"
            }`}
          >
            <ShieldCheck className="h-3 w-3" />
            {result.deliverabilityScore}/100 Confidence
          </span>

          {result.mxValid ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" />
              MX Valid · {result.mailProvider}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-800">
              <XCircle className="h-3 w-3" />
              No MX
            </span>
          )}
        </div>

        <span className="font-mono text-[11px] text-slate-500">
          {result.domain}
        </span>
      </div>

      {/* Multi-Signal Status Chips */}
      <div className="flex flex-wrap gap-1.5">
        {result.signals.map((sig) => (
          <span
            key={sig.name}
            title={sig.detail}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
              sig.status === "pass"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : sig.status === "warn"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {sig.status === "pass" ? (
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            ) : (
              <Info className="h-3 w-3 text-slate-400" />
            )}
            <span>{sig.name}:</span>
            <span className="font-semibold">{sig.detail}</span>
          </span>
        ))}
      </div>

      {/* Ranked Candidate List */}
      <div className="space-y-1.5">
        {result.candidates.map((cand, idx) => {
          const isRecommended = cand.email === result.recommendedEmail;
          return (
            <div
              key={cand.email}
              className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 ${
                isRecommended
                  ? "border-[#F2D694] bg-white"
                  : "border-slate-200/80 bg-white/70"
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-xs font-medium text-slate-900">
                  {cand.email}
                </span>
                {idx === 0 && (
                  <span className="rounded bg-[#FEF7E6] px-1.5 py-0.5 text-[10px] font-semibold text-[#784F0B]">
                    #1 Recommended
                  </span>
                )}
                {cand.gravatarConfirmed && (
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    Identity Confirmed (Gravatar)
                  </span>
                )}
              </div>
              <span className="text-[10px] text-slate-400">{cand.pattern}</span>
            </div>
          );
        })}
      </div>

      {/* MX Records + Waterfall Economics */}
      {result.mxRecords.length > 0 && (
        <ul className="space-y-0.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 font-mono text-[11px] text-slate-600">
          {result.mxRecords.slice(0, 3).map((r, i) => (
            <li key={i}>
              [{r.priority}] {r.exchange}
            </li>
          ))}
        </ul>
      )}

      <p className="text-[11px] leading-relaxed text-slate-500">
        <strong>Waterfall Cost:</strong> {result.costEstimateNote}
      </p>
    </div>
  );
}
