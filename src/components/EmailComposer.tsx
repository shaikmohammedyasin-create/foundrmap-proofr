"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bold,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  FileCode2,
  Italic,
  Link2,
  List,
  Loader2,
  Mail,
  Paperclip,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { SafetyBanner } from "@/components/SafetyBanner";
import { FounderDrawer } from "@/components/FounderDrawer";
import { SpamGuardMeter } from "@/components/SpamGuardMeter";
import { TemplatesModal } from "@/components/TemplatesModal";
import { BlueGridLoader } from "@/components/BlueGridLoader";
import { WeeklyScheduler } from "@/components/WeeklyScheduler";
import { useToast } from "@/components/ToastProvider";
import {
  SAMPLE_STUDENT_PROFILE,
  loadCustomFounders,
  loadDraftsPipeline,
  loadOutbox,
  loadSelectedFounderIds,
  loadUserBackground,
  saveDraftsPipeline,
  saveOutbox,
  saveUserBackground,
} from "@/lib/storage";
import type {
  EmailDraftItem,
  EmailTemplate,
  EmailTone,
  MatchedFounder,
  ScheduledOutboxItem,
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
  const [outbox, setOutbox] = useState<ScheduledOutboxItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTouch, setActiveTouch] = useState<TouchType>("initial");
  const [mainTab, setMainTab] = useState<"drafts" | "outbox">("drafts");
  const [schedulerOpen, setSchedulerOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"queue" | "composer" | "info">(
    "composer"
  );
  const [matchesMap, setMatchesMap] = useState<Record<string, MatchedFounder>>(
    {}
  );

  const [factsOpen, setFactsOpen] = useState(true);
  const [activeFact, setActiveFact] = useState<string | null>(null);
  const [sendingOutboxId, setSendingOutboxId] = useState<string | null>(null);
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
  const [genProgress, setGenProgress] = useState(20);
  const abortRef = useRef<AbortController | null>(null);

  const generateTop3Automatically = useCallback(
    async (
      bg: UserBackground,
      allMatches: MatchedFounder[],
      existingDrafts: EmailDraftItem[]
    ) => {
      const targetIds = allMatches.slice(0, 3).map((m) => m.founder.id);
      const mMap: Record<string, MatchedFounder> = {};
      for (const m of allMatches) mMap[m.founder.id] = m;

      const syncedExisting = existingDrafts.map((d) =>
        mMap[d.founderId]
          ? {
              ...d,
              matchScore: mMap[d.founderId].score,
              matchReasons: mMap[d.founderId].matchReasons,
            }
          : d
      );
      const draftById = new Map(syncedExisting.map((d) => [d.founderId, d]));
      const nextDrafts = [...syncedExisting];

      for (let i = 0; i < targetIds.length; i++) {
        const id = targetIds[i];
        setGenProgress(Math.round(((i + 1) / targetIds.length) * 90));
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

      setGenProgress(100);
      setDrafts(nextDrafts);
      saveDraftsPipeline(nextDrafts);
      setActiveId(nextDrafts[0]?.founderId || null);
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;

    let savedBg = loadUserBackground();
    if (!savedBg) {
      savedBg = SAMPLE_STUDENT_PROFILE;
      saveUserBackground(savedBg);
    }
    setUserBg(savedBg);
    setOutbox(loadOutbox());

    const existingDrafts = loadDraftsPipeline();
    const selectedIds = loadSelectedFounderIds();

    fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        userBackground: savedBg,
        customFounders: loadCustomFounders(),
      }),
    })
      .then((r) => r.json())
      .then(async (data: { matches?: MatchedFounder[] }) => {
        if (controller.signal.aborted) return;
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

        const syncedExisting = existingDrafts.map((d) =>
          mMap[d.founderId]
            ? {
                ...d,
                matchScore: mMap[d.founderId].score,
                matchReasons: mMap[d.founderId].matchReasons,
              }
            : d
        );
        const draftById = new Map(syncedExisting.map((d) => [d.founderId, d]));
        const nextDrafts: EmailDraftItem[] = [...syncedExisting];

        for (let i = 0; i < targetIds.length; i++) {
          if (controller.signal.aborted) break;
          const id = targetIds[i];
          setGenProgress(Math.round(((i + 1) / targetIds.length) * 90));
          if (!draftById.has(id) && mMap[id]) {
            const match = mMap[id];
            try {
              const genRes = await fetch("/api/generate-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: controller.signal,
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
              // ignore abort / individual failure
            }
          }
        }

        if (!controller.signal.aborted) {
          setGenProgress(100);
          setDrafts(nextDrafts);
          saveDraftsPipeline(nextDrafts);
          setActiveId(
            focusId && draftById.has(focusId)
              ? focusId
              : nextDrafts[0]?.founderId || null
          );
        }
      })
      .catch(() => {})
      .finally(() => setInitializing(false));

    return () => controller.abort();
  }, [focusId]);

  const activeDraft = drafts.find((d) => d.founderId === activeId) || null;
  const activeIdx = drafts.findIndex((d) => d.founderId === activeId);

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

  const handleDeleteDraft = () => {
    if (!activeDraft) return;
    const remaining = drafts.filter((d) => d.founderId !== activeDraft.founderId);
    setDrafts(remaining);
    saveDraftsPipeline(remaining);
    setActiveId(remaining[0]?.founderId || null);
    toast(`Removed ${activeDraft.founder.name} from drafts`, "info");
  };

  const handleNextDraft = () => {
    if (drafts.length < 2) return;
    const nextIdx = (activeIdx + 1) % drafts.length;
    setActiveId(drafts[nextIdx].founderId);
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

        // Also log to Outbox
        const outboxEntry: ScheduledOutboxItem = {
          id: `sent-${activeDraft.founderId}-${Date.now()}`,
          founderId: activeDraft.founderId,
          founder: activeDraft.founder,
          subject: currentTouchData.subject,
          body: currentTouchData.body,
          touchType: activeTouch,
          scheduledDate: sentAt.slice(0, 10),
          timeWindow: "Sent Immediately (Ethereal)",
          status: "Test Sent",
          previewUrl: data.previewUrl || undefined,
          createdAt: sentAt,
        };
        setOutbox((prev) => {
          const next = [outboxEntry, ...prev];
          saveOutbox(next);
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

  const handleConfirmSchedule = (newItems: ScheduledOutboxItem[]) => {
    setOutbox((prev) => {
      const existingFounderIds = new Set(
        prev
          .filter((o) => o.status === "Scheduled")
          .map((o) => o.founderId)
      );
      const deduped = newItems.filter(
        (n) => !existingFounderIds.has(n.founderId)
      );
      const merged = [...deduped, ...prev];
      saveOutbox(merged);
      return merged;
    });
    const scheduledFounderIds = new Set(newItems.map((n) => n.founderId));
    setDrafts((prev) => {
      const next = prev.map((d) =>
        scheduledFounderIds.has(d.founderId)
          ? { ...d, stage: "Scheduled" as const }
          : d
      );
      saveDraftsPipeline(next);
      return next;
    });
    setSchedulerOpen(false);
    setMainTab("outbox");
    toast(`${newItems.length} ${newItems.length === 1 ? "email" : "emails"} scheduled`);
  };

  const handleOutboxSendNow = async (item: ScheduledOutboxItem) => {
    setSendingOutboxId(item.id);
    try {
      const res = await fetch("/api/send-test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toPreviewName: item.founder.name,
          subject: item.subject,
          body: item.body,
          mode: "ethereal",
          senderName: userBg?.name || "FoundrMap Student",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Send failed");
      setOutbox((prev) => {
        const next = prev.map((o) =>
          o.id === item.id
            ? { ...o, status: "Test Sent" as const, previewUrl: data.previewUrl }
            : o
        );
        saveOutbox(next);
        return next;
      });
      setDrafts((prev) => {
        const next = prev.map((d) =>
          d.founderId === item.founderId
            ? {
                ...d,
                stage: "Test Sent" as const,
                lastPreviewUrl: data.previewUrl,
              }
            : d
        );
        saveDraftsPipeline(next);
        return next;
      });
      toast("Sent safe test to Ethereal Sandbox");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed", "error");
    } finally {
      setSendingOutboxId(null);
    }
  };

  const handleOutboxCancel = (id: string) => {
    setOutbox((prev) => {
      const next = prev.map((o) =>
        o.id === id ? { ...o, status: "Cancelled" as const } : o
      );
      saveOutbox(next);
      return next;
    });
    toast("Scheduled email cancelled", "info");
  };

  const handleApplyTemplate = (tpl: EmailTemplate) => {
    if (!activeDraft) return;
    const founderFirst =
      activeDraft.founder.name.split(" ")[0] || activeDraft.founder.name;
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

  const insertFormatting = (snippet: string) => {
    if (!currentTouchData) return;
    updateTouchDraft({
      body: `${currentTouchData.body}${currentTouchData.body.endsWith("\n") ? "" : "\n"}${snippet}`,
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        void handleSendTest("ethereal");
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

  // Generation Progress Screen (Mapped Video 00:10-00:11)
  if (initializing) {
    return (
      <div className="mx-auto my-8 max-w-md rounded-2xl border border-[#E7E5DF] bg-white p-8 text-center shadow-sm">
        <BlueGridLoader
          title="Your emails are generating"
          subtitle="Generating grounded personalized drafts..."
        />
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#C88A1E] transition-all duration-300"
            style={{ width: `${genProgress}%` }}
          />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <Link
            href="/discover"
            className="rounded-xl border border-[#E7E5DF] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to People
          </Link>
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              setInitializing(false);
              toast("Generation cancelled", "info");
            }}
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            Cancel generation
          </button>
        </div>
      </div>
    );
  }

  if (schedulerOpen && drafts.length > 0) {
    return (
      <WeeklyScheduler
        drafts={drafts}
        onBack={() => setSchedulerOpen(false)}
        onConfirmSchedule={handleConfirmSchedule}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header: Messages + Drafts | Outbox Segmented Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5DF] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
            Messages
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
            Messages
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-xl border border-[#E7E5DF] bg-slate-100/80 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMainTab("drafts")}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                mainTab === "drafts"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Drafts ({drafts.length})
            </button>
            <button
              type="button"
              onClick={() => setMainTab("outbox")}
              className={`rounded-lg px-3.5 py-1.5 transition-colors ${
                mainTab === "outbox"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Outbox ({outbox.length})
            </button>
          </div>
        </div>
      </div>

      {mainTab === "outbox" ? (
        <div className="space-y-3">
          <SafetyBanner />
          {outbox.length === 0 ? (
            <div className="rounded-2xl border border-[#E7E5DF] bg-white p-10 text-center">
              <CalendarClock className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-3 text-sm font-semibold text-slate-900">
                No scheduled or sent emails in Outbox yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Schedule drafts from the Drafts tab or send a safe Ethereal
                test email.
              </p>
              <button
                type="button"
                onClick={() => setMainTab("drafts")}
                className="mt-4 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
              >
                Go to Drafts
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {outbox.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E7E5DF] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.founder.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.founder.company}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.status === "Test Sent"
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : item.status === "Scheduled"
                              ? "bg-[#FEF7E6] text-[#A16B12] ring-1 ring-[#F2D694]"
                              : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="truncate text-xs font-medium text-slate-800">
                      {item.subject}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.scheduledDate} · {item.timeWindow}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.previewUrl && (
                      <a
                        href={item.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        Ethereal Preview
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {item.status === "Scheduled" && (
                      <>
                        <button
                          type="button"
                          disabled={sendingOutboxId === item.id}
                          onClick={() => handleOutboxSendNow(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F2937] disabled:opacity-60"
                        >
                          {sendingOutboxId === item.id && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          {sendingOutboxId === item.id
                            ? "Sending..."
                            : "Send Safe Test Now"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOutboxCancel(item.id)}
                          className="rounded-lg border border-[#E7E5DF] bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : drafts.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-[#E7E5DF] bg-white p-10 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-[#A16B12]" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No founders selected for outreach yet
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Shortlist founders on the People page or let FoundrMap load your top
            3 matched Indian startup founders automatically.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/discover"
              className="rounded-xl border border-[#E7E5DF] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Go to People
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load Top 3 Matches Automatically
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Mobile / Tablet Segmented Switcher (< lg) */}
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#E7E5DF] bg-slate-100/70 p-1 lg:hidden">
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
                    ? "bg-white text-[#A16B12] shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left Column: Queue */}
            <div
              className={`lg:col-span-3 lg:block ${
                mobilePane === "queue" ? "block" : "hidden"
              }`}
            >
              <div className="rounded-2xl border border-[#E7E5DF] bg-white">
                <div className="flex items-center justify-between border-b border-[#E7E5DF] px-4 py-3">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Queue ({drafts.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSchedulerOpen(true)}
                    className="text-[11px] font-semibold text-[#A16B12] hover:underline"
                  >
                    Schedule all →
                  </button>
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
                          isActive ? "bg-[#FEF7E6]/70" : "hover:bg-slate-50"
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

            {/* Center Column: Composer */}
            <div
              className={`space-y-4 lg:col-span-6 lg:block ${
                mobilePane === "composer" ? "block" : "hidden"
              }`}
            >
              <SafetyBanner />

              {activeDraft && (
                <div className="space-y-4 rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-2xs">
                  {/* Mapped-style Founder Header Card + 1 of N counter */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerMatch(matchesMap[activeDraft.founderId] || null)
                      }
                      className="flex items-center gap-2.5 text-left hover:opacity-80"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FEF7E6] text-xs font-semibold text-[#A16B12]">
                        {activeDraft.founder.name
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </span>
                      <div>
                        <div className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                          <span>{activeDraft.founder.name}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                        </div>
                        <p className="text-xs text-slate-500">
                          {activeDraft.founder.role} at{" "}
                          {activeDraft.founder.company}
                        </p>
                      </div>
                    </button>

                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {activeIdx + 1} of {drafts.length}
                    </span>
                  </div>

                  {/* 4-Touch Sequence Tabs */}
                  <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E7E5DF] bg-slate-50 p-1">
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
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                            isTabActive
                              ? "bg-white text-[#A16B12] shadow-2xs"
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {TONES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => handleRegenerate(t)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                            activeDraft.tone === t
                              ? "bg-slate-900 text-white"
                              : "border border-[#E7E5DF] bg-white text-slate-600 hover:bg-slate-50"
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
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <FileCode2 className="h-3.5 w-3.5 text-[#A16B12]" />
                        Templates
                      </button>
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => handleRegenerate()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5DF] bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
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

                  {/* Grounded Facts Used Strip */}
                  {currentTouchData && (
                    <div className="rounded-xl border border-[#F2D694] bg-[#FEF7E6]/70">
                      <button
                        type="button"
                        onClick={() => setFactsOpen((v) => !v)}
                        className="flex w-full items-center justify-between px-3.5 py-2 text-xs font-semibold text-[#111827]"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#A16B12]" />
                          Grounded Facts Used (
                          {currentTouchData.groundedFactsUsed.length})
                          <span className="font-normal text-[#784F0B]">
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
                        <div className="space-y-2.5 border-t border-[#F2D694] px-3.5 py-2.5">
                          <div className="flex flex-wrap gap-1.5">
                            {currentTouchData.groundedFactsUsed.map(
                              (fact, idx) => {
                                const isSelected = activeFact === fact;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() =>
                                      setActiveFact(isSelected ? null : fact)
                                    }
                                    onMouseEnter={() => setActiveFact(fact)}
                                    className={`rounded-full border px-2.5 py-1 text-left text-[11px] font-medium transition-colors ${
                                      isSelected
                                        ? "border-[#C88A1E] bg-[#111827] text-white"
                                        : "border-[#F2D694] bg-white text-slate-700 hover:border-[#C88A1E]/50 hover:text-[#A16B12]"
                                    }`}
                                  >
                                    {fact}
                                  </button>
                                );
                              }
                            )}
                          </div>
                          {activeFact && currentTouchData.body && (
                            <div className="rounded-lg border border-[#F2D694] bg-white p-3 text-xs leading-relaxed text-slate-700">
                              <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#A16B12]">
                                <span>
                                  Verified Citation Preview — matching &ldquo;
                                  {activeFact}&rdquo;
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveFact(null)}
                                  className="text-slate-400 hover:text-slate-600"
                                >
                                  Clear
                                </button>
                              </div>
                              <p className="whitespace-pre-wrap">
                                {(() => {
                                  const tokens = activeFact
                                    .split(/[\s,:/·—()]+/)
                                    .map((t) => t.trim())
                                    .filter((t) => t.length >= 3);
                                  if (tokens.length === 0) {
                                    return currentTouchData.body;
                                  }
                                  const escaped = tokens
                                    .map((t) =>
                                      t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
                                    )
                                    .join("|");
                                  const regex = new RegExp(`(${escaped})`, "gi");
                                  return currentTouchData.body
                                    .split(regex)
                                    .map((part, i) =>
                                      i % 2 === 1 ? (
                                        <mark
                                          key={i}
                                          className="rounded bg-[#FEF7E6] px-1 font-medium text-[#111827]"
                                        >
                                          {part}
                                        </mark>
                                      ) : (
                                        <React.Fragment key={i}>
                                          {part}
                                        </React.Fragment>
                                      )
                                    );
                                })()}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Subject & Body */}
                  {isGenerating ? (
                    <div className="space-y-3 py-2">
                      <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
                      <div className="h-48 w-full animate-pulse rounded-lg bg-slate-100" />
                    </div>
                  ) : !currentTouchData ? (
                    <div className="rounded-xl border border-[#E7E5DF] bg-slate-50/70 p-6 text-center">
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
                        className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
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
                            className="mt-1 w-full rounded-xl border border-[#E7E5DF] px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-[#C88A1E] focus:ring-1 focus:ring-[#C88A1E]"
                          />
                        </div>

                        {/* Formatting & Solid Blue Resume Pill Bar */}
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E7E5DF] bg-slate-50/70 px-2.5 py-1.5">
                          <div className="flex items-center gap-1 text-slate-600">
                            <button
                              type="button"
                              title="Bold snippet"
                              onClick={() => insertFormatting("**key point**")}
                              className="rounded p-1.5 hover:bg-white hover:text-slate-900"
                            >
                              <Bold className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Italic snippet"
                              onClick={() => insertFormatting("_note_")}
                              className="rounded p-1.5 hover:bg-white hover:text-slate-900"
                            >
                              <Italic className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Bullet list"
                              onClick={() => insertFormatting("- ")}
                              className="rounded p-1.5 hover:bg-white hover:text-slate-900"
                            >
                              <List className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Insert link placeholder"
                              onClick={() =>
                                insertFormatting("https://github.com/")
                              }
                              className="rounded p-1.5 hover:bg-white hover:text-slate-900"
                            >
                              <Link2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-3 py-1 text-[11px] font-semibold text-white">
                            <Paperclip className="h-3 w-3" />
                            {userBg?.resumeFileName || "Resume.pdf"}
                          </span>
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
                            className="mt-1 w-full rounded-xl border border-[#E7E5DF] p-3 text-sm leading-relaxed text-slate-800 outline-none focus:border-[#C88A1E] focus:ring-1 focus:ring-[#C88A1E]"
                          />
                        </div>
                      </div>

                      <SpamGuardMeter
                        subject={currentTouchData.subject}
                        body={currentTouchData.body}
                        touchType={activeTouch}
                        founder={activeDraft.founder}
                        userBg={userBg}
                      />
                    </>
                  )}

                  {/* Self-SMTP Toggle */}
                  <div className="flex items-center justify-end text-xs">
                    <button
                      type="button"
                      onClick={() => setShowSelfSmtp((v) => !v)}
                      className="font-medium text-[#A16B12] hover:underline"
                    >
                      {showSelfSmtp
                        ? "Hide Self-Email Test"
                        : "Send to My Email (SMTP)"}
                    </button>
                  </div>

                  {showSelfSmtp && (
                    <div className="flex flex-col gap-2 rounded-xl border border-[#E7E5DF] bg-slate-50 p-3 sm:flex-row sm:items-center">
                      <input
                        type="email"
                        value={selfEmail}
                        onChange={(e) => setSelfEmail(e.target.value)}
                        placeholder="your.email@example.com"
                        className="h-9 flex-1 rounded-lg border border-[#E7E5DF] bg-white px-3 text-xs text-slate-900 outline-none focus:border-[#C88A1E]"
                      />
                      <button
                        type="button"
                        disabled={isSending}
                        onClick={() => handleSendTest("self_smtp")}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Send to My Email
                      </button>
                    </div>
                  )}

                  {/* Sticky Composer Bottom Action Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleDeleteDraft}
                        aria-label="Delete draft"
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={handleSaveDraft}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Save className="h-3.5 w-3.5" />
                        {savedNotice ? "Saved!" : "Save"}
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
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </button>

                          <a
                            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(activeDraft.founder.emailPatterns[0]?.email || "")}&su=${encodeURIComponent(currentTouchData.subject)}&body=${encodeURIComponent(currentTouchData.body)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Gmail
                          </a>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {drafts.length > 1 && (
                        <button
                          type="button"
                          onClick={handleNextDraft}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          Next Draft
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSchedulerOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F2D694] bg-[#FEF7E6] px-3 py-2 text-xs font-semibold text-[#A16B12] hover:bg-[#FEF7E6]"
                      >
                        <CalendarClock className="h-3.5 w-3.5" />
                        Schedule
                      </button>

                      <button
                        type="button"
                        disabled={isSending || isGenerating}
                        onClick={() => handleSendTest("ethereal")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1F2937] disabled:opacity-50"
                      >
                        {isSending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Mail className="h-3.5 w-3.5" />
                        )}
                        Send Safe Test Email (Ethereal)
                      </button>
                    </div>
                  </div>

                  {sendError && (
                    <p className="text-xs font-medium text-red-600">
                      {sendError}
                    </p>
                  )}

                  {currentTouchData?.lastPreviewUrl && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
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
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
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
                <div className="sticky top-20 space-y-4 rounded-2xl border border-[#E7E5DF] bg-white p-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {activeDraft.founder.name}
                      </h3>
                      <span className="rounded-full bg-[#FEF7E6] px-2 py-0.5 text-[11px] font-semibold text-[#A16B12]">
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

                  <div className="rounded-xl border border-[#E7E5DF] bg-slate-50/70 p-3 text-xs text-slate-700">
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
                          className="rounded border border-[#E7E5DF] bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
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
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E7E5DF] bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Open Full Profile &amp; MX Check
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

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
