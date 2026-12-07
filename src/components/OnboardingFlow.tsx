"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { FactChips } from "@/components/FactChips";
import { useToast } from "@/components/ToastProvider";
import {
  SAMPLE_STUDENT_PROFILE,
  loadUserBackground,
  saveUserBackground,
} from "@/lib/storage";
import type { UserBackground } from "@/types";

const DOMAIN_OPTIONS = [
  "Full-Stack",
  "AI/GenAI",
  "Backend",
  "Developer Tools",
  "Fintech",
  "SaaS",
  "DeepTech",
  "Consumer Tech",
];

const ROLE_OPTIONS = [
  "Software Engineering Intern",
  "Founding Engineer",
  "AI Engineer",
  "Full-Stack Engineer",
  "Backend Engineer",
  "Product Intern",
];

const EMPTY_BACKGROUND: UserBackground = {
  name: "",
  email: "",
  collegeAndCity: "",
  resumeFileName: "",
  rawResumeText: "",
  freeTimeBuilderNote: "",
  targetRoles: ["Software Engineering Intern", "Founding Engineer"],
  targetDomains: ["AI/GenAI", "Developer Tools"],
  extractedFromResume: {
    education: [],
    experience: [],
    skills: [],
    projects: [],
  },
  extractedFromAnswers: {
    location: [],
    interests: [],
    targetDomains: ["AI/GenAI", "Developer Tools"],
  },
};

export function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isDemoQuery = searchParams.get("demo") === "1";
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [bg, setBg] = useState<UserBackground>(EMPTY_BACKGROUND);
  const [inputMode, setInputMode] = useState<"pdf" | "text">("pdf");
  const [pasteText, setPasteText] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isDemoQuery) {
      setBg(SAMPLE_STUDENT_PROFILE);
      setPasteText(SAMPLE_STUDENT_PROFILE.rawResumeText);
      saveUserBackground(SAMPLE_STUDENT_PROFILE);
      toast("Loaded Sample Student Profile");
      return;
    }
    const saved = loadUserBackground();
    if (saved) {
      setBg(saved);
      setPasteText(saved.rawResumeText || "");
    }
  }, [isDemoQuery, toast]);

  const updateBg = (updater: (prev: UserBackground) => UserBackground) => {
    setBg((prev) => {
      const next = updater(prev);
      saveUserBackground(next);
      return next;
    });
  };

  const handleLoadSample = () => {
    setParseError(null);
    setBg(SAMPLE_STUDENT_PROFILE);
    setPasteText(SAMPLE_STUDENT_PROFILE.rawResumeText);
    saveUserBackground(SAMPLE_STUDENT_PROFILE);
    toast("Loaded Sample Student Profile");
  };

  const handleParseFile = async (file: File) => {
    setIsParsing(true);
    setUploadProgress(35);
    setUploadedFileSize(
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`
    );
    setParseError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      setUploadProgress(70);
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to parse PDF");
      }
      setUploadProgress(100);
      updateBg((prev) => ({
        ...prev,
        name: data.name || prev.name,
        email: data.email || prev.email,
        resumeFileName: data.fileName || file.name,
        rawResumeText: data.rawResumeText || "",
        extractedFromResume: {
          education: data.education || [],
          experience: data.experience || [],
          skills: data.skills || [],
          projects: data.projects || [],
        },
      }));
      setPasteText(data.rawResumeText || "");
      toast("Resume parsed locally");
    } catch (err) {
      setUploadProgress(0);
      const msg =
        err instanceof Error ? err.message : "Could not parse resume PDF.";
      setParseError(msg);
      toast(msg, "error");
    } finally {
      setIsParsing(false);
    }
  };

  const handleParsePastedText = async () => {
    if (pasteText.trim().length < 20) {
      setParseError("Please paste at least a few lines of your resume.");
      return;
    }
    setIsParsing(true);
    setParseError(null);
    try {
      const res = await fetch("/api/parse-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: pasteText,
          fileName: "pasted_resume.txt",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to parse text");
      }
      updateBg((prev) => ({
        ...prev,
        name: data.name || prev.name,
        email: data.email || prev.email,
        resumeFileName: data.fileName || "pasted_resume.txt",
        rawResumeText: data.rawResumeText || pasteText,
        extractedFromResume: {
          education: data.education || [],
          experience: data.experience || [],
          skills: data.skills || [],
          projects: data.projects || [],
        },
      }));
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : "Failed to extract resume facts."
      );
    } finally {
      setIsParsing(false);
    }
  };

  const syncAnswersIntoPreview = (
    collegeAndCity: string,
    freeTimeNote: string,
    domains: string[]
  ) => {
    const locations = collegeAndCity
      .split(/[,/|]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 1)
      .slice(-2);
    const interestTokens = freeTimeNote
      .split(/[,.;]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 2 && s.length < 40)
      .slice(0, 4);

    updateBg((prev) => ({
      ...prev,
      collegeAndCity,
      freeTimeBuilderNote: freeTimeNote,
      targetDomains: domains,
      extractedFromAnswers: {
        location: locations,
        interests:
          interestTokens.length > 0
            ? interestTokens
            : prev.extractedFromAnswers.interests,
        targetDomains: domains,
      },
    }));
  };

  const toggleDomain = (domain: string) => {
    const next = bg.targetDomains.includes(domain)
      ? bg.targetDomains.filter((d) => d !== domain)
      : [...bg.targetDomains, domain];
    syncAnswersIntoPreview(bg.collegeAndCity, bg.freeTimeBuilderNote, next);
  };

  const toggleRole = (role: string) => {
    updateBg((prev) => ({
      ...prev,
      targetRoles: prev.targetRoles.includes(role)
        ? prev.targetRoles.filter((r) => r !== role)
        : [...prev.targetRoles, role],
    }));
  };

  const handleAddCustomDomain = () => {
    const trimmed = customDomain.trim();
    if (!trimmed) return;
    if (!bg.targetDomains.includes(trimmed)) {
      syncAnswersIntoPreview(bg.collegeAndCity, bg.freeTimeBuilderNote, [
        ...bg.targetDomains,
        trimmed,
      ]);
    }
    setCustomDomain("");
  };

  const handleContinue = () => {
    const toSave: UserBackground = {
      ...bg,
      name: bg.name.trim() || "Student Builder",
    };
    saveUserBackground(toSave);
    router.push("/discover");
  };

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="h-16 w-80 animate-pulse rounded-lg bg-slate-100" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-5" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Horizontal Step Progress Bar */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-[#C88A1E] transition-all duration-300"
          style={{ width: bg.resumeFileName ? "100%" : "45%" }}
        />
      </div>

      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
            Step 1 of 4
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Hey, upload your resume.
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Drag and drop your PDF resume or load our 1-click student demo to
            match with Indian startup founders.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLoadSample}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#F2D694] bg-[#FEF7E6] px-3.5 py-2 text-xs font-semibold text-[#784F0B] transition-colors hover:bg-[#FEF7E6]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Load Sample Student Profile (1-Click Demo)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Center Onboarding Card */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                1. Resume (Local Zero-Key PDF Parser)
              </h2>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setInputMode("pdf")}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    inputMode === "pdf"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Upload PDF
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode("text")}
                  className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                    inputMode === "text"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Paste Text
                </button>
              </div>
            </div>

            {inputMode === "pdf" ? (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) handleParseFile(f);
                }}
                className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-7 text-center transition-colors ${
                  dragActive
                    ? "border-[#C88A1E] bg-[#FEF7E6]/70"
                    : "border-slate-200 bg-slate-50/50 hover:border-slate-300"
                }`}
              >
                <input
                  type="file"
                  accept=".pdf,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleParseFile(f);
                  }}
                />
                {isParsing ? (
                  <div className="flex items-center gap-2 text-sm font-medium text-[#A16B12]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Extracting structured facts locally...
                  </div>
                ) : (
                  <>
                    <Upload className="h-6 w-6 text-slate-400" />
                    <p className="mt-2 text-sm font-medium text-slate-700">
                      Drag and drop anywhere or{" "}
                      <span className="text-[#A16B12] underline">upload</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      PDF up to 5 MB — parsed locally with unpdf
                    </p>
                  </>
                )}
              </label>
            ) : (
              <div className="mt-3 space-y-2">
                <textarea
                  rows={5}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste your resume text here (education, internships, skills, projects)..."
                  className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-800 outline-none focus:border-[#C88A1E] focus:ring-1 focus:ring-[#C88A1E]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={isParsing}
                    onClick={handleParsePastedText}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    {isParsing ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" />
                    )}
                    Extract Facts
                  </button>
                </div>
              </div>
            )}

            {isParsing && (
              <div className="mt-3 space-y-1.5 rounded-xl border border-[#F2D694] bg-[#FEF7E6]/70 p-3">
                <div className="flex items-center justify-between text-xs font-medium text-[#111827]">
                  <span>Uploading &amp; parsing locally...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#FEF7E6]">
                  <div
                    className="h-full rounded-full bg-[#C88A1E] transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {bg.resumeFileName && !isParsing && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>{bg.resumeFileName}</strong>
                    {uploadedFileSize ? ` · ${uploadedFileSize}` : ""}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateBg((prev) => ({
                      ...prev,
                      resumeFileName: "",
                      rawResumeText: "",
                    }))
                  }
                  aria-label="Remove resume"
                  className="rounded p-1 text-emerald-700 hover:bg-emerald-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {parseError && (
              <p className="mt-2 text-xs font-medium text-red-600">
                {parseError}
              </p>
            )}
          </div>

          {/* 3 Concise Personal Context Inputs */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
            <h2 className="text-sm font-semibold text-slate-900">
              2. Quick Context (3 Questions)
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Your Name
                </label>
                <input
                  type="text"
                  value={bg.name}
                  onChange={(e) =>
                    updateBg((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g., Aarav Sharma"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#C88A1E] focus:ring-1 focus:ring-[#C88A1E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  College / University & City
                </label>
                <input
                  type="text"
                  value={bg.collegeAndCity}
                  onChange={(e) =>
                    syncAnswersIntoPreview(
                      e.target.value,
                      bg.freeTimeBuilderNote,
                      bg.targetDomains
                    )
                  }
                  placeholder="e.g., B.Tech CSE, Guntur / Bengaluru"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#C88A1E] focus:ring-1 focus:ring-[#C88A1E]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                What you build or spend real time on outside class/work
              </label>
              <textarea
                rows={2}
                value={bg.freeTimeBuilderNote}
                onChange={(e) =>
                  syncAnswersIntoPreview(
                    bg.collegeAndCity,
                    e.target.value,
                    bg.targetDomains
                  )
                }
                placeholder="e.g., Building open-source developer tools, LLM agent evals, and Next.js + FastAPI side projects."
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#C88A1E] focus:ring-1 focus:ring-[#C88A1E]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Target Startup Domains
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {DOMAIN_OPTIONS.map((domain) => {
                  const selected = bg.targetDomains.includes(domain);
                  return (
                    <button
                      key={domain}
                      type="button"
                      onClick={() => toggleDomain(domain)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "border-[#111827] bg-[#111827] text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {domain}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomDomain();
                    }
                  }}
                  placeholder="Add domain (e.g., ClimateTech)"
                  className="h-8 w-56 rounded-lg border border-slate-200 px-2.5 text-xs text-slate-900 outline-none focus:border-[#C88A1E]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomDomain}
                  className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Target Roles
              </label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ROLE_OPTIONS.map((role) => {
                  const selected = bg.targetRoles.includes(role);
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => toggleRole(role)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: "What FoundrMap Read" Live Structured Preview Panel */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  What FoundrMap Read
                </h2>
                <p className="text-xs text-slate-500">
                  Edit any fact inline — emails only cite what appears here.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-5">
              <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  From Your Resume
                </p>
                <FactChips
                  label="Education"
                  items={bg.extractedFromResume.education}
                  onChange={(education) =>
                    updateBg((prev) => ({
                      ...prev,
                      extractedFromResume: {
                        ...prev.extractedFromResume,
                        education,
                      },
                    }))
                  }
                  placeholder="e.g., B.Tech CSE, IIIT"
                />
                <FactChips
                  label="Experience / Internships"
                  items={bg.extractedFromResume.experience}
                  onChange={(experience) =>
                    updateBg((prev) => ({
                      ...prev,
                      extractedFromResume: {
                        ...prev.extractedFromResume,
                        experience,
                      },
                    }))
                  }
                  placeholder="e.g., SWE Intern"
                />
                <FactChips
                  label="Skills"
                  items={bg.extractedFromResume.skills}
                  tone="blue"
                  onChange={(skills) =>
                    updateBg((prev) => ({
                      ...prev,
                      extractedFromResume: {
                        ...prev.extractedFromResume,
                        skills,
                      },
                    }))
                  }
                  placeholder="e.g., Python"
                />
                <FactChips
                  label="Projects"
                  items={bg.extractedFromResume.projects}
                  onChange={(projects) =>
                    updateBg((prev) => ({
                      ...prev,
                      extractedFromResume: {
                        ...prev.extractedFromResume,
                        projects,
                      },
                    }))
                  }
                  placeholder="e.g., Built RAG CLI"
                />
              </div>

              <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  From Your Answers
                </p>
                <FactChips
                  label="Location"
                  items={bg.extractedFromAnswers.location}
                  onChange={(location) =>
                    updateBg((prev) => ({
                      ...prev,
                      extractedFromAnswers: {
                        ...prev.extractedFromAnswers,
                        location,
                      },
                    }))
                  }
                  placeholder="e.g., Bengaluru"
                />
                <FactChips
                  label="Interests & Focus"
                  items={bg.extractedFromAnswers.interests}
                  onChange={(interests) =>
                    updateBg((prev) => ({
                      ...prev,
                      extractedFromAnswers: {
                        ...prev.extractedFromAnswers,
                        interests,
                      },
                    }))
                  }
                  placeholder="e.g., Open Source"
                />
                <FactChips
                  label="Target Domains"
                  items={bg.extractedFromAnswers.targetDomains}
                  tone="blue"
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
                  placeholder="e.g., Fintech"
                />
              </div>

              <button
                type="button"
                onClick={handleContinue}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1F2937]"
              >
                Find Matching Founders
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
