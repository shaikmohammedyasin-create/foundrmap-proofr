"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  FileCode2,
  Loader2,
  Mail,
  Paperclip,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { SafetyBanner } from "@/components/SafetyBanner";
import { FounderDrawer } from "@/components/FounderDrawer";
import { SpamGuardMeter } from "@/components/SpamGuardMeter";
import { TemplatesModal } from "@/components/TemplatesModal";
import { useToast } from "@/components/ToastProvider";
import {
  SAMPLE_STUDENT_PROFILE,
  loadCustomFounders,
  loadDraftsPipeline,
  loadSelectedFounderIds,
  loadUserBackground,
  saveDraftsPipeline,
  saveUserBackground,
} from "@/lib/storage";
import type {
  EmailDraftItem,
  EmailTemplate,
  EmailTone,
  MatchedFounder,
  TouchDraft,
  TouchType,
  UserBackground,
} from "@/types";

const TONES: EmailTone[] = [
  "Founder-to-Builder",
  "Concise Technical",
  "Coffee Chat",
];

const TOUCH_TABS: { key: TouchType; label: string }[] = [
  { key: "initial", label: "1. Initial" },
  { key: "followup_day3", label: "2. Day 3" },
  { key: "followup_day7", label: "3. Day 7" },
  { key: "followup_day14", label: "4. Day 14 Final" },
];

export function EmailComposer() {
  const searchParams = useSearchParams();
  const focusId = searchParams.get("focus");
  const { toast } = useToast();

  const [userBg, setUserBg] = useState<UserBackground | null>(null);
  const [drafts, setDrafts] = useState<EmailDraftItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTouch, setActiveTouch] = useState<TouchType>("initial");
  const [mobilePane, setMobilePane] = useState<"queue" | "composer" | "info">(
    "composer"
  );
  const [matchesMap, setMatchesMap] = useState<Record<string, MatchedFounder>>(
    {}
  );

  const [factsOpen, setFactsOpen] = useState(true);
  const [showSelfSmtp, setShowSelfSmtp] = useState(false);
  const [selfEmail, setSelfEmail] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [touchError, setTouchError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [drawerMatch, setDrawerMatch] = useState<MatchedFounder | null>(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [initializing, setInitializing] = useState(true);

  const generateTop3Automatically = useCallback(
    async (
      bg: UserBackground,
      allMatches: MatchedFounder[],
      existingDrafts: EmailDraftItem[]
    ) => {
      const targetIds = allMatches.slice(0, 3).map((m) => m.founder.id);
      const mMap: Record<string, MatchedFounder> = {};
      for (const m of allMatches) mMap[m.founder.id] = m;

      const draftById = new Map(existingDrafts.map((d) => [d.founderId, d]));
      const nextDrafts = [...existingDrafts];

      for (const id of targetIds) {
        if (!draftById.has(id) && mMap[id]) {
          const match = mMap[id];
          try {
            const genRes = await fetch("/api/generate-email", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userBackground: bg,
                founder: match.founder,
                tone: "Founder-to-Builder",
                touchType: "initial",
              }),
            });
            const gen = await genRes.json();
            const initialTouch: TouchDraft = {
              subject: gen.subject || `Quick note — ${match.founder.company}`,
              body: gen.body || "",
              groundedFactsUsed: gen.groundedFactsUsed || [],
              providerUsed: gen.providerUsed || "Zero-Key Grounded Mode",
            };
            const item: EmailDraftItem = {
              founderId: id,
              founder: match.founder,
              matchScore: match.score,
              matchReasons: match.matchReasons,
              subject: initialTouch.subject,
              body: initialTouch.body,
              tone: "Founder-to-Builder",
              groundedFactsUsed: initialTouch.groundedFactsUsed,
              providerUsed: initialTouch.providerUsed,
              stage: "Drafted",
              sequences: { initial: initialTouch },
            };
            nextDrafts.push(item);
            draftById.set(id, item);
          } catch {
            // ignore
          }
        }
      }

      setDrafts(nextDrafts);
      saveDraftsPipeline(nextDrafts);
      setActiveId(nextDrafts[0]?.founderId || null);
    },
    []
  );

  useEffect(() => {
    let savedBg = loadUserBackground();
    if (!savedBg) {
      savedBg = SAMPLE_STUDENT_PROFILE;
      saveUserBackground(savedBg);
    }
    setUserBg(savedBg);

    const existingDrafts = loadDraftsPipeline();
    const selectedIds = loadSelectedFounderIds();

    fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userBackground: savedBg,
        customFounders: loadCustomFounders(),
      }),
    })
      .then((r) => r.json())
      .then(async (data: { matches?: MatchedFounder[] }) => {
        const allMatches = data.matches || [];
        const mMap: Record<string, MatchedFounder> = {};
        for (const m of allMatches) {
          mMap[m.founder.id] = m;
        }
        setMatchesMap(mMap);

        const targetIds =
          selectedIds.length > 0
            ? [...selectedIds]
            : existingDrafts.map((d) => d.founderId);

        if (focusId && !targetIds.includes(focusId)) {
          targetIds.unshift(focusId);
        }

        if (targetIds.length === 0) {
          setDrafts([]);
          setActiveId(null);
          return;
        }

        const draftById = new Map(existingDrafts.map((d) => [d.founderId, d]));
        const nextDrafts: EmailDraftItem[] = [...existingDrafts];

        for (const id of targetIds) {
          if (!draftById.has(id) && mMap[id]) {
            const match = mMap[id];
            try {
              const genRes = await fetch("/api/generate-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  userBackground: savedBg,
                  founder: match.founder,
                  tone: "Founder-to-Builder",
                  touchType: "initial",
                }),
              });
              const gen = await genRes.json();
              const initialTouch: TouchDraft = {
                subject: gen.subject || `Quick note — ${match.founder.company}`,
                body: gen.body || "",
                groundedFactsUsed: gen.groundedFactsUsed || [],
                providerUsed: gen.providerUsed || "Zero-Key Grounded Mode",
              };
              const item: EmailDraftItem = {
                founderId: id,
                founder: match.founder,
                matchScore: match.score,
                matchReasons: match.matchReasons,
                subject: initialTouch.subject,
                body: initialTouch.body,
                tone: "Founder-to-Builder",
                groundedFactsUsed: initialTouch.groundedFactsUsed,
                providerUsed: initialTouch.providerUsed,
                stage: "Drafted",
                sequences: { initial: initialTouch },
              };
              nextDrafts.push(item);
              draftById.set(id, item);
            } catch {
              // ignore
            }
          }
        }

        setDrafts(nextDrafts);
        saveDraftsPipeline(nextDrafts);
        setActiveId(
          focusId && draftById.has(focusId)
            ? focusId
            : nextDrafts[0]?.founderId || null
        );
      })
      .finally(() => setInitializing(false));
  }, [focusId]);

  const activeDraft = drafts.find((d) => d.founderId === activeId) || null;

  const currentTouchData: TouchDraft | null = useMemo(() => {
    if (!activeDraft) return null;
    if (activeTouch === "initial") {
      return (
        activeDraft.sequences?.initial ?? {
          subject: activeDraft.subject,
          body: activeDraft.body,
          groundedFactsUsed: activeDraft.groundedFactsUsed,
          providerUsed: activeDraft.providerUsed,
          lastPreviewUrl: activeDraft.lastPreviewUrl,
          lastSentAt: activeDraft.lastSentAt,
        }
      );
    }
    return activeDraft.sequences?.[activeTouch] ?? null;
  }, [activeDraft, activeTouch]);

  const updateTouchDraft = useCallback(
    (patch: Partial<TouchDraft>) => {
      setDrafts((prev) => {
        const next = prev.map((d) => {
          if (d.founderId !== activeId) return d;
          const existingTouch: TouchDraft =
            activeTouch === "initial"
              ? d.sequences?.initial ?? {
                  subject: d.subject,
                  body: d.body,
                  groundedFactsUsed: d.groundedFactsUsed,
                  providerUsed: d.providerUsed,
                  lastPreviewUrl: d.lastPreviewUrl,
                  lastSentAt: d.lastSentAt,
                }
              : d.sequences?.[activeTouch] ?? {
                  subject: "",
                  body: "",
                  groundedFactsUsed: [],
                  providerUsed: d.providerUsed,
                };
          const updatedTouch: TouchDraft = { ...existingTouch, ...patch };
          return {
            ...d,
            ...(activeTouch === "initial"
              ? {
                  subject: updatedTouch.subject,
                  body: updatedTouch.body,
                  groundedFactsUsed: updatedTouch.groundedFactsUsed,
                  providerUsed: updatedTouch.providerUsed,
                  lastPreviewUrl: updatedTouch.lastPreviewUrl,
                  lastSentAt: updatedTouch.lastSentAt,
                }
              : {}),
            sequences: {
              ...(d.sequences || {}),
              [activeTouch]: updatedTouch,
            },
          };
        });
        saveDraftsPipeline(next);
        return next;
      });
    },
    [activeId, activeTouch]
  );

  const handleRegenerate = useCallback(
    async (toneOverride?: EmailTone, touchOverride?: TouchType) => {
      if (!activeDraft || !userBg) return;
      const targetFounderId = activeDraft.founderId;
      const toneToUse = toneOverride ?? activeDraft.tone;
      const touchToUse = touchOverride ?? activeTouch;
      setIsGenerating(true);
      setTouchError(null);
      setSendError(null);
      try {
        const res = await fetch("/api/generate-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userBackground: userBg,
            founder: activeDraft.founder,
            tone: toneToUse,
            touchType: touchToUse,
          }),
        });
        const gen = await res.json();
        if (!res.ok) throw new Error(gen.error || "Failed to generate email");

        setDrafts((prev) => {
          const next = prev.map((d) => {
            if (d.founderId !== targetFounderId) return d;
            const newTouch: TouchDraft = {
              subject: gen.subject || `Follow-up — ${d.founder.company}`,
              body: gen.body || "",
              groundedFactsUsed: gen.groundedFactsUsed || [],
              providerUsed: gen.providerUsed || d.providerUsed,
            };
            return {
              ...d,
              tone: toneToUse,
              ...(touchToUse === "initial"
                ? {
                    subject: newTouch.subject,
                    body: newTouch.body,
                    groundedFactsUsed: newTouch.groundedFactsUsed,
                    providerUsed: newTouch.providerUsed,
                  }
                : {}),
              sequences: {
                ...(d.sequences || {}),
                [touchToUse]: newTouch,
              },
            };
          });
          saveDraftsPipeline(next);
          return next;
        });
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to generate email";
        setTouchError(msg);
        setSendError(msg);
        toast(msg, "error");
      } finally {
        setIsGenerating(false);
      }
    },
    [activeDraft, activeTouch, toast, userBg]
  );

  // Auto-generate Day 3 / Day 7 follow-up whenever switching tabs or founders
  useEffect(() => {
    setTouchError(null);
  }, [activeId, activeTouch]);

  useEffect(() => {
    if (
      !initializing &&
      activeDraft &&
      userBg &&
      activeTouch !== "initial" &&
      !activeDraft.sequences?.[activeTouch] &&
      !isGenerating &&
      !touchError
    ) {
      void handleRegenerate(activeDraft.tone, activeTouch);
    }
  }, [
    initializing,
    activeDraft,
    userBg,
    activeTouch,
    isGenerating,
    touchError,
    handleRegenerate,
  ]);

  const handleSwitchTouch = (nextTouch: TouchType) => {
    setTouchError(null);
    setActiveTouch(nextTouch);
  };

  const handleSaveDraft = () => {
    saveDraftsPipeline(drafts);
    setSavedNotice(true);
    toast("Draft saved locally");
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleSendTest = useCallback(
    async (mode: "ethereal" | "self_smtp") => {
      if (!activeDraft || !currentTouchData) return;
      setIsSending(true);
      setSendError(null);
      try {
        const res = await fetch("/api/send-test-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            toPreviewName: activeDraft.founder.name,
            subject: currentTouchData.subject,
            body: currentTouchData.body,
            mode,
            testRecipientEmail: mode === "self_smtp" ? selfEmail.trim() : "",
            senderName: userBg?.name || "FoundrMap Student",
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Send failed");

        const sentAt = new Date().toISOString();
        setDrafts((prev) => {
          const next = prev.map((d) => {
            if (d.founderId !== activeId) return d;
            const updatedTouch: TouchDraft = {
              ...currentTouchData,
              lastPreviewUrl: data.previewUrl || undefined,
              lastSentAt: sentAt,
            };
            return {
              ...d,
              stage: "Test Sent" as const,
              lastSentMode: mode,
              lastPreviewUrl: data.previewUrl || d.lastPreviewUrl,
              lastSentAt: sentAt,
              sequences: {
                ...(d.sequences || {}),
                [activeTouch]: updatedTouch,
              },
            };
          });
          saveDraftsPipeline(next);
          return next;
        });
        toast(
          mode === "ethereal"
            ? "Safe test email sent to Ethereal Sandbox"
            : "Test email sent to your own address"
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Send failed";
        setSendError(msg);
        toast(msg, "error");
      } finally {
        setIsSending(false);
      }
    },
    [
      activeDraft,
      activeId,
      activeTouch,
      currentTouchData,
      selfEmail,
      toast,
      userBg?.name,
    ]
  );

  const handleApplyTemplate = (tpl: EmailTemplate) => {
    if (!activeDraft) return;
    const founderFirst = activeDraft.founder.name.split(" ")[0] || activeDraft.founder.name;
    const userHighlight =
      userBg?.extractedFromResume.projects[0] ||
      userBg?.freeTimeBuilderNote ||
      `building with ${userBg?.extractedFromResume.skills.slice(0, 2).join(" & ") || "TypeScript"}`;

    const replaceVars = (str: string) =>
      str
        .replaceAll("{{founder_first_name}}", founderFirst)
        .replaceAll("{{company}}", activeDraft.founder.company)
        .replaceAll("{{shared_hook}}", activeDraft.founder.recentHook)
        .replaceAll("{{user_name}}", userBg?.name || "Student Builder")
        .replaceAll("{{user_highlight}}", userHighlight);

    updateTouchDraft({
      subject: replaceVars(tpl.subject),
      body: replaceVars(tpl.body),
    });
    toast(`Applied template "${tpl.name}"`);
  };

  // Keyboard shortcuts: J/K or ArrowUp/ArrowDown to switch founders; Cmd/Ctrl+Enter to test send
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleSendTest("ethereal");
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (drafts.length < 2) return;

      const idx = drafts.findIndex((d) => d.founderId === activeId);
      if (e.key === "ArrowDown" || e.key.toLowerCase() === "j") {
        e.preventDefault();
        const nextIdx = (idx + 1) % drafts.length;
        setActiveId(drafts[nextIdx].founderId);
      } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "k") {
        e.preventDefault();
        const prevIdx = (idx - 1 + drafts.length) % drafts.length;
        setActiveId(drafts[prevIdx].founderId);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeId, drafts, handleSendTest]);

  if (initializing) {
    return (
      <div className="space-y-4">
        <div className="h-12 w-72 animate-pulse rounded-lg bg-slate-100" />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-3" />
          <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-6" />
          <div className="h-96 animate-pulse rounded-xl bg-slate-100 lg:col-span-3" />
        </div>
      </div>
    );
  }

  if (drafts.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-slate-50/60 p-10 text-center">
        <Sparkles className="mx-auto h-8 w-8 text-blue-600" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">
          No founders selected for outreach yet
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Shortlist founders on the Discover page or let FoundrMap load your
          top 3 matched Indian startup founders automatically.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/discover"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Go to Discover
          </Link>
          <button
            type="button"
            onClick={() => {
              if (!userBg) return;
              setInitializing(true);
              generateTop3Automatically(
                userBg,
                Object.values(matchesMap).sort((a, b) => b.score - a.score),
                []
              ).finally(() => setInitializing(false));
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Top 3 Matches Automatically
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Step 3 of 4
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Review, edit & safe test send
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-[11px] text-slate-400 xl:inline">
            Shortcuts: J/K switch founder • Ctrl/Cmd+Enter test send
          </span>
          <Link
            href="/pipeline"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View Outreach Pipeline →
          </Link>
        </div>
      </div>

      {/* Mobile / Tablet Segmented Switcher (< lg) */}
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 lg:hidden">
        {(
          [
            { key: "queue", label: `Queue (${drafts.length})` },
            { key: "composer", label: "Composer" },
            { key: "info", label: "Founder Info" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMobilePane(tab.key)}
            className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
              mobilePane === tab.key
                ? "bg-white text-blue-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Queue of Selected Founders */}
        <div
          className={`lg:col-span-3 lg:block ${
            mobilePane === "queue" ? "block" : "hidden"
          }`}
        >
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Outreach Queue ({drafts.length})
              </h2>
            </div>
            <div className="max-h-[640px] divide-y divide-slate-100 overflow-y-auto">
              {drafts.map((item) => {
                const isActive = item.founderId === activeId;
                const isSent = item.stage === "Test Sent";
                return (
                  <button
                    key={item.founderId}
                    type="button"
                    onClick={() => {
                      setActiveId(item.founderId);
                      setMobilePane("composer");
                    }}
                    className={`flex w-full items-start justify-between px-4 py-3 text-left transition-colors ${
                      isActive ? "bg-blue-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            isSent ? "bg-emerald-500" : "bg-amber-400"
                          }`}
                        />
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {item.founder.name}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate pl-4 text-xs text-slate-500">
                        {item.founder.company}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {item.matchScore}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center Column: Email Editor */}
        <div
          className={`space-y-4 lg:col-span-6 lg:block ${
            mobilePane === "composer" ? "block" : "hidden"
          }`}
        >
          <SafetyBanner />

          {activeDraft && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
              {/* 3-Touch Sequence Tabs */}
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                {TOUCH_TABS.map((tab) => {
                  const isTabActive = activeTouch === tab.key;
                  const hasSent = Boolean(
                    tab.key === "initial"
                      ? activeDraft.sequences?.initial?.lastPreviewUrl ||
                          activeDraft.lastPreviewUrl
                      : activeDraft.sequences?.[tab.key]?.lastPreviewUrl
                  );
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => handleSwitchTouch(tab.key)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        isTabActive
                          ? "bg-white text-blue-700 shadow-2xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <span>{tab.label}</span>
                      {hasSent && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tone + Templates + Regenerate Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {TONES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      disabled={isGenerating}
                      onClick={() => handleRegenerate(t)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        activeDraft.tone === t
                          ? "bg-slate-900 text-white"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTemplatesOpen(true)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <FileCode2 className="h-3.5 w-3.5 text-blue-600" />
                    Templates
                  </button>
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() => handleRegenerate()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    {isGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    Regenerate
                  </button>
                </div>
              </div>

              {/* Grounded Facts Used Collapsible Strip */}
              {currentTouchData && (
                <div className="rounded-lg border border-blue-100 bg-blue-50/50">
                  <button
                    type="button"
                    onClick={() => setFactsOpen((v) => !v)}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-xs font-semibold text-blue-900"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                      Grounded Facts Used (
                      {currentTouchData.groundedFactsUsed.length})
                      <span className="font-normal text-blue-700">
                        • {currentTouchData.providerUsed}
                      </span>
                    </span>
                    {factsOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {factsOpen && (
                    <ul className="space-y-1 border-t border-blue-100 px-3.5 py-2.5 text-xs text-slate-700">
                      {currentTouchData.groundedFactsUsed.map((fact, idx) => (
                        <li key={idx}>• {fact}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Subject & Body (with smooth skeleton while generating or 1-click fallback) */}
              {isGenerating ? (
                <div className="space-y-3 py-2">
                  <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
                  <div className="h-48 w-full animate-pulse rounded-lg bg-slate-100" />
                </div>
              ) : !currentTouchData ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 text-center">
                  <p className="text-sm font-medium text-slate-800">
                    {touchError
                      ? `Could not generate follow-up: ${touchError}`
                      : "No draft generated for this follow-up touch yet."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTouchError(null);
                      void handleRegenerate(activeDraft.tone, activeTouch);
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate Follow-Up
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={currentTouchData.subject}
                        onChange={(e) =>
                          updateTouchDraft({ subject: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Message Body
                      </label>
                      <textarea
                        rows={9}
                        value={currentTouchData.body}
                        onChange={(e) =>
                          updateTouchDraft({ body: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-200 p-3 text-sm leading-relaxed text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Live Outreach Quality & Spam-Guard Meter */}
                  <SpamGuardMeter
                    subject={currentTouchData.subject}
                    body={currentTouchData.body}
                    touchType={activeTouch}
                    founder={activeDraft.founder}
                    userBg={userBg}
                  />
                </>
              )}

              {/* Resume Attachment Indicator */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-600">
                  <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                  Resume:{" "}
                  <strong className="text-slate-800">
                    {userBg?.resumeFileName || "Profile Summary"}
                  </strong>
                </span>

                <button
                  type="button"
                  onClick={() => setShowSelfSmtp((v) => !v)}
                  className="text-xs font-medium text-blue-600 hover:underline"
                >
                  {showSelfSmtp ? "Hide Self-Email Test" : "Send to My Email"}
                </button>
              </div>

              {showSelfSmtp && (
                <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center">
                  <input
                    type="email"
                    value={selfEmail}
                    onChange={(e) => setSelfEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="h-9 flex-1 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => handleSendTest("self_smtp")}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send to My Email (SMTP)
                  </button>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savedNotice ? "Saved!" : "Save Draft"}
                  </button>

                  {currentTouchData && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const txt = `Subject: ${currentTouchData.subject}\n\n${currentTouchData.body}`;
                          void navigator.clipboard?.writeText(txt);
                          toast("Copied subject & body to clipboard");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copy Email
                      </button>

                      <a
                        href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(activeDraft.founder.emailPatterns[0]?.email || "")}&su=${encodeURIComponent(currentTouchData.subject)}&body=${encodeURIComponent(currentTouchData.body)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open in Gmail
                      </a>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isSending || isGenerating}
                  onClick={() => handleSendTest("ethereal")}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Mail className="h-3.5 w-3.5" />
                  )}
                  Send Safe Test Email (Ethereal)
                </button>
              </div>

              {sendError && (
                <p className="text-xs font-medium text-red-600">{sendError}</p>
              )}

              {/* Green Confirmation Card with Clickable Ethereal Preview URL */}
              {currentTouchData?.lastPreviewUrl && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Safe Test Email Sent to Ethereal Sandbox!
                  </div>
                  <p className="mt-1 text-emerald-800">
                    Inspect the exact rendered SMTP email in your browser:
                  </p>
                  <a
                    href={currentTouchData.lastPreviewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                  >
                    Open Ethereal Email Preview
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Compact Founder Reference Card */}
        <div
          className={`lg:col-span-3 lg:block ${
            mobilePane === "info" ? "block" : "hidden"
          }`}
        >
          {activeDraft && (
            <div className="sticky top-20 space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {activeDraft.founder.name}
                  </h3>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    {activeDraft.matchScore}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {activeDraft.founder.role} • {activeDraft.founder.company}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {activeDraft.founder.city} • {activeDraft.founder.stage}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs text-slate-700">
                <p className="font-semibold text-slate-900">Recent Hook</p>
                <p className="mt-1 leading-relaxed text-slate-600">
                  {activeDraft.founder.recentHook}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Why You Match
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {activeDraft.matchReasons.map((r) => (
                    <span
                      key={r}
                      className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setDrawerMatch(matchesMap[activeDraft.founderId] || null)
                }
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Open Full Profile & MX Check
              </button>
            </div>
          )}
        </div>
      </div>

      <FounderDrawer
        match={drawerMatch}
        onClose={() => setDrawerMatch(null)}
        onDraftEmail={() => setDrawerMatch(null)}
      />

      <TemplatesModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onApplyTemplate={handleApplyTemplate}
      />
    </div>
  );
}
