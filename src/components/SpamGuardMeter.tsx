"use client";

import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { FounderProfile, TouchType, UserBackground } from "@/types";

const SPAM_PHRASES = [
  "i hope this email finds you well",
  "synergy",
  "passionate",
  "rockstar",
  "to whom it may concern",
  "touch base",
];

interface SpamGuardMeterProps {
  subject: string;
  body: string;
  touchType: TouchType;
  founder: FounderProfile;
  userBg: UserBackground | null;
}

export function SpamGuardMeter({
  subject,
  body,
  touchType,
  founder,
  userBg,
}: SpamGuardMeterProps) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const wordOk =
    touchType === "initial"
      ? words >= 75 && words <= 140
      : words >= 25 && words <= 70;
  const wordTargetLabel =
    touchType === "initial" ? "75–140w" : "25–70w";

  const subjectLen = subject.trim().length;
  const subjectOk = subjectLen > 0 && subjectLen <= 60;

  const combinedLower = `${subject} ${body}`.toLowerCase();
  const founderFirst = (founder.name.split(" ")[0] || "").toLowerCase();
  const companyLower = founder.company.toLowerCase();

  const hasFounderName = founderFirst.length > 1 && combinedLower.includes(founderFirst);
  const hasCompanyName = companyLower.length > 1 && combinedLower.includes(companyLower);
  const matchedFact =
    (userBg?.extractedFromResume.skills || []).some((s) =>
      combinedLower.includes(s.toLowerCase())
    ) ||
    founder.techStack.some((t) => combinedLower.includes(t.toLowerCase())) ||
    founder.interests.some((i) =>
      combinedLower.includes(i.toLowerCase().split(" ")[0])
    );

  const groundingOk = hasFounderName && hasCompanyName && matchedFact;

  const flaggedPhrases = SPAM_PHRASES.filter((phrase) =>
    combinedLower.includes(phrase)
  );
  const spamOk = flaggedPhrases.length === 0;

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold text-slate-700">
          Outreach Quality & Spam-Guard
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              wordOk
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            }`}
          >
            {wordOk ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <AlertTriangle className="h-3 w-3" />
            )}
            {words} words ({wordTargetLabel})
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              subjectOk
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            }`}
          >
            {subjectOk ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <AlertTriangle className="h-3 w-3" />
            )}
            Subject {subjectLen}/60 chars
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              groundingOk
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
            }`}
          >
            {groundingOk ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <AlertTriangle className="h-3 w-3" />
            )}
            Grounded Personalization
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              spamOk
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-red-50 text-red-700 ring-1 ring-red-200"
            }`}
          >
            {spamOk ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <AlertTriangle className="h-3 w-3" />
            )}
            {spamOk ? "Zero Cliches" : `${flaggedPhrases.length} Cliche Flagged`}
          </span>
        </div>
      </div>

      {!spamOk && (
        <p className="mt-2 text-[11px] font-medium text-red-700">
          Avoid filler phrase(s):{" "}
          {flaggedPhrases.map((p) => `"${p}"`).join(", ")}
        </p>
      )}
    </div>
  );
}
