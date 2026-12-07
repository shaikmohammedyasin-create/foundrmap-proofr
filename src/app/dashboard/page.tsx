"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Columns3,
  Mail,
  Sparkles,
  Users,
} from "lucide-react";
import {
  loadCustomFounders,
  loadDraftsPipeline,
  loadMeetings,
  loadOutbox,
  loadSelectedFounderIds,
  loadUserBackground,
} from "@/lib/storage";
import type {
  EmailDraftItem,
  MeetingItem,
  ScheduledOutboxItem,
  UserBackground,
} from "@/types";

export default function DashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [startupCount, setStartupCount] = useState(200);
  const [userBg, setUserBg] = useState<UserBackground | null>(null);
  const [selectedCount, setSelectedCount] = useState(0);
  const [drafts, setDrafts] = useState<EmailDraftItem[]>([]);
  const [outbox, setOutbox] = useState<ScheduledOutboxItem[]>([]);
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);

  useEffect(() => {
    setUserBg(loadUserBackground());
    setSelectedCount(loadSelectedFounderIds().length);
    setDrafts(loadDraftsPipeline());
    setOutbox(loadOutbox());
    setMeetings(loadMeetings());
    setStartupCount(200 + loadCustomFounders().length);
    setMounted(true);

    fetch("/api/health")
      .then((r) => r.json())
      .then((d: { startupCount?: number }) => {
        if (typeof d.startupCount === "number") {
          setStartupCount(d.startupCount + loadCustomFounders().length);
        }
      })
      .catch(() => {});
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="h-14 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const draftsReady = drafts.filter((d) => d.stage === "Drafted").length;
  const scheduledIds = new Set([
    ...drafts.filter((d) => d.stage === "Scheduled").map((d) => d.founderId),
    ...outbox.filter((o) => o.status === "Scheduled").map((o) => o.founderId),
  ]);
  const testSentIds = new Set([
    ...drafts.filter((d) => d.stage === "Test Sent").map((d) => d.founderId),
    ...outbox.filter((o) => o.status === "Test Sent").map((o) => o.founderId),
  ]);
  const scheduledCount = scheduledIds.size;
  const testSentCount = testSentIds.size;
  const upcomingMeetings = meetings.filter(
    (m) => m.status === "Upcoming"
  ).length;

  const kpis = [
    { label: "Discovered Founders", value: startupCount, href: "/discover" },
    { label: "Selected", value: selectedCount, href: "/discover" },
    { label: "Drafts Ready", value: draftsReady, href: "/drafts" },
    { label: "Scheduled", value: scheduledCount, href: "/drafts" },
    { label: "Test Sent", value: testSentCount, href: "/pipeline" },
    { label: "Upcoming Meetings", value: upcomingMeetings, href: "/meetings" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E7E5DF] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
            Dashboard
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back{userBg?.name ? `, ${userBg.name.split(" ")[0]}` : ""}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your Indian startup cold-outreach command center.
          </p>
        </div>

        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1F2937]"
        >
          Discover Founders
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="rounded-2xl border border-[#E7E5DF] bg-white p-4 shadow-2xs transition-colors hover:border-[#F2D694]"
          >
            <p className="text-[11px] font-medium text-slate-500">
              {kpi.label}
            </p>
            <p className="mt-1.5 text-2xl font-semibold text-slate-900">
              {kpi.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-[#E7E5DF] bg-white p-5 lg:col-span-5">
          <h2 className="text-sm font-semibold text-slate-900">
            Quick Actions
          </h2>
          <div className="space-y-2 text-xs">
            <Link
              href="/onboarding?demo=1"
              className="flex items-center justify-between rounded-xl border border-[#E7E5DF] bg-slate-50/70 px-3.5 py-3 font-semibold text-slate-800 hover:bg-[#FEF7E6]/70"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#A16B12]" />
                Load Sample Student Profile
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/discover"
              className="flex items-center justify-between rounded-xl border border-[#E7E5DF] bg-slate-50/70 px-3.5 py-3 font-semibold text-slate-800 hover:bg-[#FEF7E6]/70"
            >
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#A16B12]" />
                Browse {startupCount} Indian Startups
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/drafts"
              className="flex items-center justify-between rounded-xl border border-[#E7E5DF] bg-slate-50/70 px-3.5 py-3 font-semibold text-slate-800 hover:bg-[#FEF7E6]/70"
            >
              <span className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#A16B12]" />
                Open Messages &amp; Weekly Scheduler
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <Link
              href="/pipeline"
              className="flex items-center justify-between rounded-xl border border-[#E7E5DF] bg-slate-50/70 px-3.5 py-3 font-semibold text-slate-800 hover:bg-[#FEF7E6]/70"
            >
              <span className="flex items-center gap-2">
                <Columns3 className="h-4 w-4 text-[#A16B12]" />
                Track Pipeline &amp; Export CSV
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </Link>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-[#E7E5DF] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Upcoming Coffee Chats &amp; Recent Outreach
            </h2>
            <Link
              href="/meetings"
              className="text-xs font-semibold text-[#A16B12] hover:underline"
            >
              View Calendar →
            </Link>
          </div>

          <div className="space-y-2.5 text-xs">
            {meetings.slice(0, 3).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-[#E7E5DF] bg-slate-50/60 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-[#A16B12]" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      {m.founderName} · {m.company}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {m.date} · {m.time}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#FEF7E6] px-2 py-0.5 text-[10px] font-semibold text-[#A16B12]">
                  {m.status}
                </span>
              </div>
            ))}

            {drafts.slice(0, 2).map((d) => (
              <div
                key={d.founderId}
                className="flex items-center justify-between rounded-xl border border-[#E7E5DF] bg-white px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <div>
                    <p className="font-semibold text-slate-900">
                      {d.founder.name} ({d.founder.company})
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {d.subject}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                  {d.stage}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
