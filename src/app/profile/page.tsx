"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { FactChips } from "@/components/FactChips";
import { useToast } from "@/components/ToastProvider";
import {
  SAMPLE_STUDENT_PROFILE,
  clearAllFoundrMapStorage,
  loadUserBackground,
  saveUserBackground,
} from "@/lib/storage";
import type { AIMode, UserBackground } from "@/types";

export default function ProfilePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [bg, setBg] = useState<UserBackground>(SAMPLE_STUDENT_PROFILE);
  const [aiMode, setAiMode] = useState<AIMode>("Zero-Key Grounded Mode");

  useEffect(() => {
    const saved = loadUserBackground();
    if (saved) {
      setBg(saved);
    } else {
      saveUserBackground(SAMPLE_STUDENT_PROFILE);
    }
    setMounted(true);

    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { aiMode?: AIMode }) => {
        if (d.aiMode) setAiMode(d.aiMode);
      })
      .catch(() => {});
  }, []);

  const updateBg = (updater: (prev: UserBackground) => UserBackground) => {
    setBg((prev) => {
      const next = updater(prev);
      saveUserBackground(next);
      return next;
    });
  };

  const handleReset = () => {
    clearAllFoundrMapStorage();
    toast("Demo data reset", "info");
    router.push("/onboarding");
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="h-14 w-60 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-80 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E5E7EB] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0038FF]">
            Profile &amp; Settings
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
            {bg.name || "Student Builder"}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {bg.collegeAndCity || "Upload your resume or edit extracted facts"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Replace Resume
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </div>

      {/* System Status Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <Sparkles className="h-4 w-4 text-[#0038FF]" />
            Active AI Engine: {aiMode}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            3-tier open-source fallback with strict anti-hallucination fact
            grounding.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-950">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Ethereal Safe Sandbox Active
          </div>
          <p className="mt-1 text-xs text-emerald-800">
            Real founders are never emailed; all sends route to Ethereal Preview
            URLs.
          </p>
        </div>
      </div>

      {/* Parsed Resume & Editable Facts */}
      <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <FileText className="h-4 w-4 text-[#0038FF]" />
            <span>{bg.resumeFileName || "No resume uploaded"}</span>
          </div>
          <span className="text-xs text-slate-500">Auto-saved locally</span>
        </div>

        <FactChips
          label="Education"
          items={bg.extractedFromResume.education}
          onChange={(education) =>
            updateBg((prev) => ({
              ...prev,
              extractedFromResume: { ...prev.extractedFromResume, education },
            }))
          }
        />
        <FactChips
          label="Experience / Internships"
          items={bg.extractedFromResume.experience}
          onChange={(experience) =>
            updateBg((prev) => ({
              ...prev,
              extractedFromResume: { ...prev.extractedFromResume, experience },
            }))
          }
        />
        <FactChips
          label="Skills"
          tone="blue"
          items={bg.extractedFromResume.skills}
          onChange={(skills) =>
            updateBg((prev) => ({
              ...prev,
              extractedFromResume: { ...prev.extractedFromResume, skills },
            }))
          }
        />
        <FactChips
          label="Projects"
          items={bg.extractedFromResume.projects}
          onChange={(projects) =>
            updateBg((prev) => ({
              ...prev,
              extractedFromResume: { ...prev.extractedFromResume, projects },
            }))
          }
        />
        <FactChips
          label="Interests"
          items={bg.extractedFromAnswers.interests}
          onChange={(interests) =>
            updateBg((prev) => ({
              ...prev,
              extractedFromAnswers: { ...prev.extractedFromAnswers, interests },
            }))
          }
        />
      </div>

      {/* Target Domains, Roles & Builder Background */}
      <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            Outreach Preferences &amp; Builder Context
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Synced with Onboarding and used to rank founders and personalize
            drafts.
          </p>
        </div>

        <FactChips
          label="Target Domains"
          tone="blue"
          items={bg.targetDomains}
          onChange={(targetDomains) =>
            updateBg((prev) => ({
              ...prev,
              targetDomains,
              extractedFromAnswers: {
                ...prev.extractedFromAnswers,
                targetDomains,
              },
            }))
          }
        />
        <FactChips
          label="Target Roles"
          items={bg.targetRoles}
          onChange={(targetRoles) =>
            updateBg((prev) => ({ ...prev, targetRoles }))
          }
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Builder Background / Free-Time Note
          </label>
          <textarea
            rows={3}
            value={bg.freeTimeBuilderNote}
            onChange={(e) =>
              updateBg((prev) => ({
                ...prev,
                freeTimeBuilderNote: e.target.value,
              }))
            }
            placeholder="Describe what you build, hackathons, open-source work, or projects..."
            className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] p-3 text-xs text-slate-800 outline-none focus:border-[#0038FF] focus:ring-1 focus:ring-[#0038FF]"
          />
        </div>
      </div>
    </div>
  );
}
