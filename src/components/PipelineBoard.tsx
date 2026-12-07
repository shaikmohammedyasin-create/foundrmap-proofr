"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Download,
  ExternalLink,
  Kanban,
  Table as TableIcon,
  Upload,
} from "lucide-react";
import {
  exportWorkspaceJson,
  importWorkspaceJson,
  loadDraftsPipeline,
  saveDraftsPipeline,
} from "@/lib/storage";
import { useToast } from "@/components/ToastProvider";
import type { EmailDraftItem, PipelineStage } from "@/types";

const STAGES: PipelineStage[] = [
  "To Contact",
  "Drafted",
  "Scheduled",
  "Test Sent",
  "Replied",
  "Coffee Chat",
];

export function PipelineBoard() {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [items, setItems] = useState<EmailDraftItem[]>([]);
  const [view, setView] = useState<"table" | "kanban">("table");

  useEffect(() => {
    setItems(loadDraftsPipeline());
    setMounted(true);
  }, []);

  const updateItem = (
    founderId: string,
    patch: Partial<EmailDraftItem>
  ) => {
    setItems((prev) => {
      const next = prev.map((it) =>
        it.founderId === founderId ? { ...it, ...patch } : it
      );
      saveDraftsPipeline(next);
      return next;
    });
    if (patch.stage) {
      toast(`Updated stage to "${patch.stage}"`);
    }
  };

  const totalShortlisted = items.length;
  const draftsReady = items.filter((i) => i.stage === "Drafted").length;
  const testSentCount = items.filter((i) => i.stage === "Test Sent").length;
  const repliesOrChats = items.filter(
    (i) => i.stage === "Replied" || i.stage === "Coffee Chat"
  ).length;

  const handleExportCsv = () => {
    const headers = [
      "Founder",
      "Role",
      "Company",
      "City",
      "Stage",
      "Match Score",
      "Subject",
      "Follow-Up Date",
      "Notes",
      "Ethereal Preview URL",
    ];
    const escape = (val: string) =>
      `"${(val || "").replace(/"/g, '""')}"`;

    const rows = items.map((it) =>
      [
        escape(it.founder.name),
        escape(it.founder.role),
        escape(it.founder.company),
        escape(it.founder.city),
        escape(it.stage),
        String(it.matchScore),
        escape(it.subject),
        escape(it.followUpDate || ""),
        escape(it.notes || ""),
        escape(it.lastPreviewUrl || ""),
      ].join(",")
    );

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foundrmap_outreach_pipeline.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported outreach pipeline CSV");
  };

  const handleExportJson = () => {
    const json = exportWorkspaceJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foundrmap_workspace_backup.json";
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported JSON workspace backup");
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importWorkspaceJson(text);
      setItems(restored.draftsPipeline || loadDraftsPipeline());
      toast("Restored workspace from JSON backup");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Invalid backup JSON file",
        "error"
      );
    } finally {
      e.target.value = "";
    }
  };

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="h-14 w-72 animate-pulse rounded-lg bg-slate-100" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
            Step 4 of 4
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Track outreach pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage follow-up dates, notes, and Ethereal test previews across your
            shortlisted Indian startup founders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setView("table")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium ${
                view === "table"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium ${
                view === "kanban"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600"
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Kanban
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Backup JSON
          </button>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <Upload className="h-3.5 w-3.5" />
            Restore JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Shortlisted</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {totalShortlisted}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Drafts Ready</p>
          <p className="mt-1 text-2xl font-semibold text-amber-600">
            {draftsReady}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Test Emails Sent</p>
          <p className="mt-1 text-2xl font-semibold text-[#A16B12]">
            {testSentCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Replies / Coffee Chats
          </p>
          <p className="mt-1 text-2xl font-semibold text-emerald-600">
            {repliesOrChats}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-10 text-center">
          <p className="text-sm text-slate-600">
            No outreach items in your pipeline yet.
          </p>
          <Link
            href="/discover"
            className="mt-3 inline-flex items-center rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
          >
            Discover Founders →
          </Link>
        </div>
      ) : view === "table" ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Founder & Startup</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Last Subject & Preview</th>
                  <th className="px-4 py-3">Follow-Up</th>
                  <th className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.founderId} className="align-top hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">
                        {item.founder.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.founder.company} • {item.founder.city}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={item.stage}
                        onChange={(e) =>
                          updateItem(item.founderId, {
                            stage: e.target.value as PipelineStage,
                          })
                        }
                        aria-label={`Stage for ${item.founder.name}`}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 outline-none focus:border-[#C88A1E]"
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="truncate text-xs font-medium text-slate-800">
                        {item.subject}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[11px]">
                        <Link
                          href={`/drafts?focus=${encodeURIComponent(item.founderId)}`}
                          className="text-[#A16B12] hover:underline"
                        >
                          Edit Draft
                        </Link>
                        {item.lastPreviewUrl && (
                          <a
                            href={item.lastPreviewUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-emerald-700 hover:underline"
                          >
                            Ethereal Preview
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="date"
                        value={item.followUpDate || ""}
                        onChange={(e) =>
                          updateItem(item.founderId, {
                            followUpDate: e.target.value,
                          })
                        }
                        className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-700 outline-none focus:border-[#C88A1E]"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="text"
                        value={item.notes || ""}
                        onChange={(e) =>
                          updateItem(item.founderId, { notes: e.target.value })
                        }
                        placeholder="Add outreach notes..."
                        className="w-48 rounded-md border border-slate-200 px-2.5 py-1 text-xs text-slate-700 outline-none focus:border-[#C88A1E]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="flex snap-x gap-4 overflow-x-auto pb-3 lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0">
          {STAGES.map((stage) => {
            const stageItems = items.filter((i) => i.stage === stage);
            return (
              <div
                key={stage}
                className="flex min-w-[260px] shrink-0 snap-start flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-3 lg:min-w-0"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    {stage}
                  </span>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    {stageItems.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {stageItems.map((item) => (
                    <div
                      key={item.founderId}
                      className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 shadow-2xs"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          {item.founder.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.founder.company}
                        </p>
                      </div>
                      <select
                        value={item.stage}
                        onChange={(e) =>
                          updateItem(item.founderId, {
                            stage: e.target.value as PipelineStage,
                          })
                        }
                        className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700"
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      {item.lastPreviewUrl && (
                        <a
                          href={item.lastPreviewUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline"
                        >
                          Ethereal Preview
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
