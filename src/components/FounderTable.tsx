"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Eye,
  Filter,
  FlaskConical,
  Loader2,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { FounderDrawer } from "@/components/FounderDrawer";
import { EmailWaterfallCard } from "@/components/EmailWaterfallCard";
import { BlueGridLoader } from "@/components/BlueGridLoader";
import { useToast } from "@/components/ToastProvider";
import type { MxVerificationResult } from "@/lib/email-patterns";
import {
  SAMPLE_STUDENT_PROFILE,
  loadCustomFounders,
  loadSelectedFounderIds,
  loadUserBackground,
  saveCustomFounders,
  saveSelectedFounderIds,
  saveUserBackground,
} from "@/lib/storage";
import type { FounderProfile, MatchedFounder, UserBackground } from "@/types";

export function FounderTable() {
  const router = useRouter();
  const { toast } = useToast();
  const [userBg, setUserBg] = useState<UserBackground | null>(null);
  const [matches, setMatches] = useState<MatchedFounder[]>([]);
  const [facets, setFacets] = useState<{
    cities: string[];
    sectors: string[];
    stages: string[];
  }>({ cities: [], sectors: [], stages: [] });

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All");
  const [sector, setSector] = useState("All");
  const [stage, setStage] = useState("All");
  const [hiringOnly, setHiringOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"score" | "stage">("score");

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMatch, setActiveMatch] = useState<MatchedFounder | null>(null);
  const [loading, setLoading] = useState(true);
  const [mxCache, setMxCache] = useState<Record<string, MxVerificationResult>>(
    {}
  );
  const [batchVerifying, setBatchVerifying] = useState(false);
  const [liveTesterOpen, setLiveTesterOpen] = useState(false);
  const [testFounderName, setTestFounderName] = useState("Soham");
  const [testLastName, setTestLastName] = useState("Ganatra");
  const [testDomain, setTestDomain] = useState("composio.dev");
  const [testRunning, setTestRunning] = useState(false);
  const [testResult, setTestResult] = useState<MxVerificationResult | null>(
    null
  );
  const [customFounders, setCustomFounders] = useState<FounderProfile[]>([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("Co-Founder & CTO");
  const [newCompany, setNewCompany] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [newCity, setNewCity] = useState("Bengaluru");
  const [newSector, setNewSector] = useState("AI/GenAI");
  const [newTech, setNewTech] = useState("Python, TypeScript, Next.js");
  const [newHook, setNewHook] = useState("");

  useEffect(() => {
    let saved = loadUserBackground();
    if (!saved) {
      saved = SAMPLE_STUDENT_PROFILE;
      saveUserBackground(saved);
    }
    setUserBg(saved);
    setSelectedIds(loadSelectedFounderIds());
    setCustomFounders(loadCustomFounders());
  }, []);

  useEffect(() => {
    if (!userBg) return;
    let cancelled = false;
    setLoading(true);

    fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userBackground: userBg,
        filters: { search, city, sector, stage, hiringOnly, sortBy },
        customFounders,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setMatches(data.matches || []);
        if (data.facets) setFacets(data.facets);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userBg, search, city, sector, stage, hiringOnly, sortBy, customFounders]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      saveSelectedFounderIds(next);
      return next;
    });
  };

  const handleDraftSingle = (m: MatchedFounder) => {
    const next = selectedIds.includes(m.founder.id)
      ? selectedIds
      : [...selectedIds, m.founder.id];
    saveSelectedFounderIds(next);
    setSelectedIds(next);
    router.push(`/drafts?focus=${encodeURIComponent(m.founder.id)}`);
  };

  const handleGenerateBulk = () => {
    saveSelectedFounderIds(selectedIds);
    router.push("/drafts");
  };

  const allVisibleSelected = useMemo(
    () =>
      matches.length > 0 &&
      matches.every((m) => selectedIds.includes(m.founder.id)),
    [matches, selectedIds]
  );

  const handleBatchVerifyTop5 = async () => {
    const top5 = matches.slice(0, 5);
    if (top5.length === 0) return;
    setBatchVerifying(true);
    try {
      const results = await Promise.all(
        top5.map(async (m) => {
          if (mxCache[m.founder.id]) return [m.founder.id, mxCache[m.founder.id]] as const;
          const res = await fetch("/api/verify-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              domain: m.founder.domain,
              founderName: m.founder.name,
            }),
          });
          const data = (await res.json()) as MxVerificationResult;
          return [m.founder.id, data] as const;
        })
      );
      setMxCache((prev) => {
        const next = { ...prev };
        for (const [id, r] of results) {
          if (r && typeof r.mxValid === "boolean") next[id] = r;
        }
        return next;
      });
      toast(`Verified DNS MX for top ${top5.length} founders`);
    } catch {
      toast("Batch MX check encountered an error", "error");
    } finally {
      setBatchVerifying(false);
    }
  };

  const runLiveWaterfall = async (
    firstName: string,
    lastName: string,
    domain: string
  ) => {
    const d = domain.trim();
    const n = `${firstName.trim()} ${lastName.trim()}`.trim() || "Founder";
    if (!d) {
      toast("Please enter a company domain", "error");
      return;
    }
    setTestRunning(true);
    try {
      const res = await fetch("/api/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: d, founderName: n }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Waterfall check failed");
      setTestResult(data as MxVerificationResult);
      toast(`Waterfall complete for ${d}`);
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Live waterfall check failed",
        "error"
      );
    } finally {
      setTestRunning(false);
    }
  };

  const handleRunLiveTester = async (e: React.FormEvent) => {
    e.preventDefault();
    await runLiveWaterfall(testFounderName, testLastName, testDomain);
  };

  const handleAddCustomStartup = (e: React.FormEvent) => {
    e.preventDefault();
    const company = newCompany.trim();
    const domain = newDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0];
    const name = newName.trim();
    if (!company || !domain || !name) {
      toast("Founder name, company, and domain are required", "error");
      return;
    }

    const first = name.toLowerCase().split(/\s+/)[0] || "founder";
    const profile: FounderProfile = {
      id: `custom-${Date.now()}`,
      name,
      role: newRole.trim() || "Founder",
      company,
      companyWebsite: `https://${domain}`,
      domain,
      city: newCity.trim() || "Bengaluru",
      sector: [newSector],
      stage: "Seed",
      isHiring: true,
      oneLiner: `${company} — custom startup added by user.`,
      techStack: newTech
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      education: [{ institution: "Startup Founder", degree: "Custom Entry" }],
      pastCompanies: ["Custom Entry"],
      interests: [newSector, "Early-Stage"],
      recentHook:
        newHook.trim() || `Building ${company} in ${newCity.trim() || "India"}.`,
      linkedinUrl: `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(name + " " + company)}`,
      emailPatterns: [
        { email: `${first}@${domain}`, pattern: "first@domain", confidence: "High" },
      ],
      source: "User Custom Entry",
      verifiedAt: "2026-12-06",
    };

    const next = [profile, ...customFounders];
    setCustomFounders(next);
    saveCustomFounders(next);
    setAddModalOpen(false);
    setNewName("");
    setNewCompany("");
    setNewDomain("");
    setNewHook("");
    toast(`Added ${company} to your directory`);
  };

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(matches.map((m) => m.founder.id));
      const next = selectedIds.filter((id) => !visibleSet.has(id));
      setSelectedIds(next);
      saveSelectedFounderIds(next);
    } else {
      const merged = Array.from(
        new Set([...selectedIds, ...matches.map((m) => m.founder.id)])
      );
      setSelectedIds(merged);
      saveSelectedFounderIds(merged);
    }
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
            People
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            People
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {matches.length} ranked for{" "}
            <span className="font-medium text-slate-900">
              {userBg?.name || "you"}
            </span>{" "}
            across {200 + customFounders.length} verified Indian startups.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-[#A16B12]" />
          <span>{matches.length} ranked for you</span>
        </div>
      </div>

      {/* Filters Top Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div className="relative min-w-[210px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search founder, startup, or stack..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#C88A1E] focus:ring-1 focus:ring-[#C88A1E]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="hidden h-3.5 w-3.5 text-slate-400 sm:inline" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Filter by city"
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#C88A1E]"
          >
            <option value="All">All Cities</option>
            {facets.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            aria-label="Filter by sector"
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#C88A1E]"
          >
            <option value="All">All Sectors</option>
            {facets.sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            aria-label="Filter by stage"
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#C88A1E]"
          >
            <option value="All">All Stages</option>
            {facets.stages.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setHiringOnly((v) => !v)}
            className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
              hiringOnly
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Hiring Only
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "score" | "stage")}
            aria-label="Sort by"
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#C88A1E]"
          >
            <option value="score">Sort: Best Match Score</option>
            <option value="stage">Sort: Company Stage</option>
          </select>

          <button
            type="button"
            disabled={batchVerifying || loading || matches.length === 0}
            onClick={handleBatchVerifyTop5}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F2D694] bg-[#FEF7E6] px-3 text-xs font-semibold text-[#784F0B] transition-colors hover:bg-[#FEF7E6] disabled:opacity-50"
          >
            {batchVerifying ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
            Batch Verify Top 5 MX
          </button>

          <button
            type="button"
            onClick={() => setLiveTesterOpen((v) => !v)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
              liveTesterOpen
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Test Any Founder / Domain Live
          </button>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Custom Startup
          </button>
        </div>
      </div>

      {liveTesterOpen && (
        <div className="space-y-3 rounded-xl border border-[#F2D694] bg-[#FEF7E6]/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
                Live Multi-Signal Email Discovery Waterfall ($0)
              </h2>
              <p className="text-[11px] text-slate-600">
                Test any founder + domain live (DNS MX, Mail Provider, SPF,
                DMARC, Gravatar MD5, security.txt).
              </p>
            </div>
          </div>

          <form
            onSubmit={handleRunLiveTester}
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={testFounderName}
              onChange={(e) => setTestFounderName(e.target.value)}
              placeholder="First name (e.g. Soham)"
              aria-label="Test founder first name"
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none focus:border-[#C88A1E] sm:w-40"
            />
            <input
              type="text"
              value={testLastName}
              onChange={(e) => setTestLastName(e.target.value)}
              placeholder="Last name (optional)"
              aria-label="Test founder last name"
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none focus:border-[#C88A1E] sm:w-40"
            />
            <input
              type="text"
              value={testDomain}
              onChange={(e) => setTestDomain(e.target.value)}
              placeholder="Company domain (e.g. composio.dev)"
              aria-label="Test company domain"
              className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none focus:border-[#C88A1E]"
            />
            <button
              type="submit"
              disabled={testRunning}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#111827] px-4 text-xs font-semibold text-white hover:bg-[#1F2937] disabled:opacity-50"
            >
              {testRunning ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              Run Live Waterfall
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500">
              1-click presets:
            </span>
            {[
              {
                label: "Composio · composio.dev",
                first: "Soham",
                last: "Ganatra",
                domain: "composio.dev",
              },
              {
                label: "Sarvam AI · sarvam.ai",
                first: "Vivek",
                last: "Raghavan",
                domain: "sarvam.ai",
              },
              {
                label: "Razorpay · razorpay.com",
                first: "Harshil",
                last: "Mathur",
                domain: "razorpay.com",
              },
            ].map((preset) => (
              <button
                key={preset.domain}
                type="button"
                disabled={testRunning}
                onClick={() => {
                  setTestFounderName(preset.first);
                  setTestLastName(preset.last);
                  setTestDomain(preset.domain);
                  void runLiveWaterfall(
                    preset.first,
                    preset.last,
                    preset.domain
                  );
                }}
                className="rounded-full border border-[#F2D694] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#A16B12] transition-colors hover:bg-[#FEF7E6] disabled:opacity-50"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {testResult && <EmailWaterfallCard result={testResult} />}
        </div>
      )}

      {/* Mobile Card List (< md) */}
      <div className="space-y-2.5 md:hidden">
        {loading ? (
          <div className="rounded-2xl border border-[#E7E5DF] bg-white p-6">
            <BlueGridLoader
              title="Finding founders for you"
              subtitle="Ranking profiles..."
            />
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl border border-[#E7E5DF] bg-white p-6 text-center text-sm text-slate-500">
            No founders match your current filters.
          </div>
        ) : (
          matches.map((m, idx) => {
            const isSelected = selectedIds.includes(m.founder.id);
            const initials = m.founder.name
              .split(" ")
              .map((p) => p[0])
              .slice(0, 2)
              .join("");
            return (
              <div
                key={m.founder.id}
                onClick={() => setActiveMatch(m)}
                className={`rounded-2xl border bg-white p-4 transition-colors ${
                  isSelected
                    ? "border-l-4 border-[#C88A1E] bg-[#FEF7E6]/70"
                    : "border-[#E7E5DF]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelect(m.founder.id);
                      }}
                      aria-label={`Select ${m.founder.name}`}
                      className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        isSelected
                          ? "border-[#C88A1E] bg-[#111827] text-white"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </button>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FEF7E6] text-xs font-semibold text-[#A16B12]">
                      {initials}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        <span className="mr-1 font-mono text-xs text-slate-400">
                          {idx + 1}
                        </span>
                        {m.founder.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {m.founder.role} at {m.founder.company} ·{" "}
                        {m.founder.city}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
                        {m.matchReasons.map((reason) => (
                          <span key={reason} className="inline-flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#C88A1E]" />
                            {reason}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#FEF7E6] px-2.5 py-0.5 text-xs font-semibold text-[#A16B12]">
                    {m.score}
                  </span>
                </div>

                {mxCache[m.founder.id]?.mxValid && (
                  <div className="mt-2 pl-12">
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      MX Valid · {mxCache[m.founder.id].mailProvider}
                    </span>
                  </div>
                )}

                <div
                  className="mt-3 flex justify-end gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => setActiveMatch(m)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDraftSingle(m)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#111827] px-2.5 py-1 text-xs font-medium text-white"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Draft
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Main Ranked Table (md+) */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E7E5DF] bg-white shadow-2xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="w-10 px-4 py-3">
                  <button
                    type="button"
                    onClick={toggleSelectAllVisible}
                    aria-label="Select all visible founders"
                    className={`flex h-4 w-4 items-center justify-center rounded border ${
                      allVisibleSelected
                        ? "border-[#111827] bg-[#111827] text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {allVisibleSelected && <Check className="h-3 w-3" />}
                  </button>
                </th>
                <th className="w-14 px-2 py-3">Rank</th>
                <th className="px-4 py-3">Founder & Role</th>
                <th className="px-4 py-3">Startup & City</th>
                <th className="px-4 py-3">Match</th>
                <th className="px-4 py-3">Why You Match</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-4 py-4">
                      <div className="h-4 w-4 rounded bg-slate-200" />
                    </td>
                    <td className="px-2 py-4">
                      <div className="h-3 w-6 rounded bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-32 rounded bg-slate-200" />
                      <div className="mt-1.5 h-3 w-24 rounded bg-slate-100" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-28 rounded bg-slate-200" />
                      <div className="mt-1.5 h-3 w-20 rounded bg-slate-100" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-5 w-10 rounded-full bg-slate-200" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-1.5">
                        <div className="h-5 w-20 rounded bg-slate-100" />
                        <div className="h-5 w-20 rounded bg-slate-100" />
                      </div>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="ml-auto h-7 w-28 rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : matches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-500">
                    No founders match your current filters. Try clearing one of
                    the filters above.
                  </td>
                </tr>
              ) : (
                matches.map((m, idx) => {
                  const isSelected = selectedIds.includes(m.founder.id);
                  return (
                    <tr
                      key={m.founder.id}
                      onClick={() => setActiveMatch(m)}
                      className={`cursor-pointer transition-colors hover:bg-slate-50/90 ${
                        isSelected ? "bg-[#FEF7E6]/70" : ""
                      }`}
                    >
                      <td
                        className="px-4 py-3.5"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(m.founder.id);
                        }}
                      >
                        <button
                          type="button"
                          aria-label={`Select ${m.founder.name}`}
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            isSelected
                              ? "border-[#111827] bg-[#111827] text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" />}
                        </button>
                      </td>
                      <td className="px-2 py-3.5 font-mono text-xs font-semibold text-slate-400">
                        #{idx + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">
                          {m.founder.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {m.founder.role}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5 font-medium text-slate-900">
                          <span>{m.founder.company}</span>
                          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {m.founder.stage}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">
                          {m.founder.city} • {m.founder.sector.slice(0, 2).join(", ")}
                        </div>
                        {mxCache[m.founder.id] && (
                          <div className="mt-1">
                            {mxCache[m.founder.id].mxValid ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                MX Valid · {mxCache[m.founder.id].mailProvider}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 ring-1 ring-red-200">
                                No MX
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            m.score >= 75
                              ? "bg-[#FEF7E6] text-[#784F0B] ring-1 ring-[#F2D694]"
                              : m.score >= 55
                                ? "bg-slate-100 text-slate-800"
                                : "bg-slate-50 text-slate-600"
                          }`}
                        >
                          {m.score}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {m.matchReasons.map((reason) => (
                            <span
                              key={reason}
                              className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                            >
                              {reason}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td
                        className="px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setActiveMatch(m)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Profile
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDraftSingle(m)}
                            className="inline-flex items-center gap-1 rounded-md bg-[#111827] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#1F2937]"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            Draft
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sticky Floating Bottom Selection Bar (above mobile 6-tab bar) */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-16 left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-[#E7E5DF] bg-white px-4 py-2.5 shadow-xl lg:bottom-5">
          <span className="text-xs font-semibold text-slate-800">
            {selectedIds.length} selected
          </span>
          <button
            type="button"
            onClick={handleGenerateBulk}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1F2937]"
          >
            Generate emails
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Slide-Over Founder Profile Drawer */}
      <FounderDrawer
        match={activeMatch}
        cachedMx={activeMatch ? mxCache[activeMatch.founder.id] : null}
        onMxVerified={(id, res) =>
          setMxCache((prev) => ({ ...prev, [id]: res }))
        }
        onClose={() => setActiveMatch(null)}
        onDraftEmail={handleDraftSingle}
      />

      {/* Add Custom Startup / Founder Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Add Custom Startup / Founder
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Saved in your browser and ranked immediately by the Hybrid
                  Matching Engine.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddCustomStartup} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-medium text-slate-700">Founder Name *</label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Riya Mehta"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">Role</label>
                  <input
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-medium text-slate-700">Startup *</label>
                  <input
                    required
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="e.g. FinStack"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">Domain *</label>
                  <input
                    required
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                    placeholder="e.g. finstack.in"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-medium text-slate-700">City</label>
                  <input
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">Sector</label>
                  <select
                    value={newSector}
                    onChange={(e) => setNewSector(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  >
                    <option value="AI/GenAI">AI/GenAI</option>
                    <option value="Developer Tools">Developer Tools</option>
                    <option value="Fintech">Fintech</option>
                    <option value="SaaS">SaaS</option>
                    <option value="Consumer Tech">Consumer Tech</option>
                    <option value="DeepTech">DeepTech</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-medium text-slate-700">
                  Tech Stack (comma-separated)
                </label>
                <input
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                />
              </div>

              <div>
                <label className="font-medium text-slate-700">
                  Recent Verifiable Hook
                </label>
                <input
                  value={newHook}
                  onChange={(e) => setNewHook(e.target.value)}
                  placeholder="e.g. Launched open-source SDK for UPI reconciliation"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#111827] px-4 py-2 font-semibold text-white hover:bg-[#1F2937]"
                >
                  Add &amp; Rank
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
