"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import indianStartups from "@/data/indian_startups.json";
import { useToast } from "@/components/ToastProvider";
import {
  SAMPLE_STUDENT_PROFILE,
  loadMeetings,
  loadUserBackground,
  saveMeetings,
} from "@/lib/storage";
import type {
  FounderProfile,
  MeetingItem,
  MeetingStatus,
  UserBackground,
} from "@/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function MeetingsPage() {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // December (0-indexed)
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [founderName, setFounderName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("Co-Founder");
  const [date, setDate] = useState("2026-12-10");
  const [time, setTime] = useState("4:00 PM IST");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<MeetingStatus>("Upcoming");
  const [userBg, setUserBg] = useState<UserBackground>(SAMPLE_STUDENT_PROFILE);
  const [prepMeeting, setPrepMeeting] = useState<MeetingItem | null>(null);

  useEffect(() => {
    setMeetings(loadMeetings());
    setUserBg(loadUserBackground() || SAMPLE_STUDENT_PROFILE);
    setMounted(true);
  }, []);

  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const datesWithMeetings = useMemo(() => {
    const map = new Set<string>();
    for (const m of meetings) {
      if (m.status !== "Cancelled") map.add(m.date);
    }
    return map;
  }, [meetings]);

  const filteredMeetings = useMemo(() => {
    const sorted = [...meetings].sort((a, b) => a.date.localeCompare(b.date));
    if (!selectedDate) return sorted;
    return sorted.filter((m) => m.date === selectedDate);
  }, [meetings, selectedDate]);

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const openAddModal = (prefillDate?: string) => {
    setEditingId(null);
    setFounderName("");
    setCompany("");
    setRole("Co-Founder");
    setDate(prefillDate || "2026-12-12");
    setTime("4:00 PM IST");
    setNotes("");
    setStatus("Upcoming");
    setModalOpen(true);
  };

  const openEditModal = (m: MeetingItem) => {
    setEditingId(m.id);
    setFounderName(m.founderName);
    setCompany(m.company);
    setRole(m.role);
    setDate(m.date);
    setTime(m.time);
    setNotes(m.notes || "");
    setStatus(m.status);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!founderName.trim() || !company.trim() || !date) {
      toast("Founder name, company, and date are required", "error");
      return;
    }

    if (editingId) {
      const next = meetings.map((m) =>
        m.id === editingId
          ? {
              ...m,
              founderName: founderName.trim(),
              company: company.trim(),
              role: role.trim() || "Founder",
              date,
              time: time.trim() || "4:00 PM IST",
              notes: notes.trim(),
              status,
            }
          : m
      );
      setMeetings(next);
      saveMeetings(next);
      toast("Meeting updated");
    } else {
      const item: MeetingItem = {
        id: `mtg-${Date.now()}`,
        founderName: founderName.trim(),
        company: company.trim(),
        role: role.trim() || "Founder",
        date,
        time: time.trim() || "4:00 PM IST",
        notes: notes.trim(),
        status,
      };
      const next = [...meetings, item];
      setMeetings(next);
      saveMeetings(next);
      toast("Coffee chat scheduled");
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    const next = meetings.filter((m) => m.id !== id);
    setMeetings(next);
    saveMeetings(next);
    toast("Meeting removed", "info");
  };

  const handleDownloadIcs = (m: MeetingItem) => {
    const cleanDate = (m.date || "2026-12-10").replace(/-/g, "");
    const timeMatch = (m.time || "4:00 PM").match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    let hour = timeMatch ? parseInt(timeMatch[1], 10) : 16;
    const min = timeMatch ? parseInt(timeMatch[2], 10) : 0;
    const ampm = timeMatch?.[3]?.toUpperCase();
    if (ampm === "PM" && hour < 12) hour += 12;
    if (ampm === "AM" && hour === 12) hour = 0;

    const pad = (n: number) => String(n).padStart(2, "0");
    const dtStart = `${cleanDate}T${pad(hour)}${pad(min)}00`;
    const endHour = (hour + (min + 20 >= 60 ? 1 : 0)) % 24;
    const endMin = (min + 20) % 60;
    const dtEnd = `${cleanDate}T${pad(endHour)}${pad(endMin)}00`;

    const summary = `Coffee Chat: ${m.founderName} (${m.company})`;
    const desc = (m.notes || `Intro call with ${m.founderName}, ${m.role} at ${m.company}`).replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//FoundrMap//Coffee Chat//EN",
      "BEGIN:VEVENT",
      `UID:${m.id}@foundrmap.app`,
      `DTSTAMP:${cleanDate}T090000Z`,
      `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
      `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coffee-chat-${m.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Downloaded .ics invite for ${m.company}`);
  };

  const getPrepData = (m: MeetingItem) => {
    const founders = indianStartups as FounderProfile[];
    const founder = founders.find(
      (f) =>
        (m.founderId && f.id === m.founderId) ||
        f.company.toLowerCase() === m.company.toLowerCase() ||
        f.name.toLowerCase() === m.founderName.toLowerCase()
    );
    const userSkills = userBg.extractedFromResume.skills || [];
    const founderTech = founder?.techStack || [];
    const sharedTech = founderTech.filter((t) =>
      userSkills.some(
        (s) =>
          s.toLowerCase().includes(t.toLowerCase()) ||
          t.toLowerCase().includes(s.toLowerCase())
      )
    );
    return {
      founder,
      sharedTech: sharedTech.length > 0 ? sharedTech : userSkills.slice(0, 3),
      topProject:
        userBg.extractedFromResume.projects[0] ||
        userBg.freeTimeBuilderNote ||
        "Recent full-stack & AI engineering work",
      questions: [
        founder?.recentHook
          ? `What surprised your team most while shipping "${founder.recentHook}"?`
          : `What is the hardest engineering bottleneck at ${m.company} over the next 90 days?`,
        `Where do early-career builders add the highest leverage in ${m.company}'s ${founder?.sector?.[0] || "product"} stack today?`,
        `If I built a small 48-hour integration or prototype around ${founderTech[0] || m.company}, what problem would be most valuable?`,
      ],
    };
  };

  if (!mounted) {
    return (
      <div className="space-y-6">
        <div className="h-12 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E7E5DF] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
            Meetings
          </p>
          <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900">
            Meetings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Coffee chats and founder intro calls across your Indian startup
            outreach.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openAddModal(selectedDate || undefined)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1F2937]"
        >
          <Plus className="h-4 w-4" />
          Add Meeting
        </button>
      </div>

      {/* Monthly Calendar Card */}
      <div className="rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between pb-4">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-[#A16B12]" />
            <h2 className="text-base font-semibold text-slate-900">
              {MONTHS[month]} {year}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="mr-2 rounded-lg border border-[#E7E5DF] px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Show all dates
              </button>
            )}
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="rounded-lg border border-[#E7E5DF] p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="rounded-lg border border-[#E7E5DF] p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>

        {/* Day Grid */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="h-11" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const hasMeeting = datesWithMeetings.has(iso);
            const isSelected = selectedDate === iso;
            return (
              <button
                key={iso}
                type="button"
                onClick={() =>
                  setSelectedDate((prev) => (prev === iso ? null : iso))
                }
                className={`relative flex h-11 flex-col items-center justify-center rounded-xl font-medium transition-colors ${
                  isSelected
                    ? "bg-[#111827] font-semibold text-white"
                    : hasMeeting
                      ? "bg-[#FEF7E6]/70 font-semibold text-slate-900 hover:bg-[#FEF7E6]"
                      : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{day}</span>
                {hasMeeting && (
                  <span
                    className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                      isSelected ? "bg-white" : "bg-[#C88A1E]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Upcoming Card */}
      <div className="rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-semibold text-slate-900">
            {selectedDate ? `Meetings on ${selectedDate}` : "Upcoming"} (
            {filteredMeetings.length})
          </h2>
        </div>

        {filteredMeetings.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No coffee chats scheduled for this selection.
          </div>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {filteredMeetings.map((m) => {
              const initials = m.founderName
                .split(" ")
                .map((p) => p[0])
                .slice(0, 2)
                .join("");
              return (
                <div
                  key={m.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF7E6] text-xs font-semibold text-[#A16B12]">
                      {initials}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {m.founderName}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            m.status === "Upcoming"
                              ? "bg-[#FEF7E6] text-[#A16B12]"
                              : m.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {m.role} · {m.company}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                        <Clock className="h-3 w-3 text-[#A16B12]" />
                        {m.date} · {m.time}
                      </p>
                      {m.notes && (
                        <p className="mt-1 text-xs text-slate-500">{m.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => setPrepMeeting(m)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F2D694] bg-[#FEF7E6] px-2.5 py-1.5 text-xs font-semibold text-[#A16B12] hover:bg-[#FEF7E6]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Prep Brief
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadIcs(m)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download .ics
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(m)}
                      aria-label={`Edit ${m.founderName} meeting`}
                      className="rounded-lg border border-[#E7E5DF] p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(m.id)}
                      aria-label={`Delete ${m.founderName} meeting`}
                      className="rounded-lg border border-[#E7E5DF] p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Prep Brief Modal */}
      {prepMeeting && (() => {
        const prep = getPrepData(prepMeeting);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-[1px]">
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E7E5DF] bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#A16B12]">
                    <Sparkles className="h-3.5 w-3.5" />
                    1-Page Coffee Chat Prep Brief
                  </span>
                  <h2 className="mt-0.5 text-lg font-semibold text-slate-900">
                    {prepMeeting.founderName} · {prepMeeting.company}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {prepMeeting.role} · {prepMeeting.date} · {prepMeeting.time}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPrepMeeting(null)}
                  aria-label="Close prep brief"
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <p className="font-semibold text-slate-900">
                    Company &amp; Recent Verifiable Hook
                  </p>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    {prep.founder?.oneLiner ||
                      `${prepMeeting.company} — Indian startup founder intro call.`}
                  </p>
                  {prep.founder?.recentHook && (
                    <p className="mt-2 rounded-lg bg-white px-2.5 py-1.5 font-medium text-slate-800">
                      Hook: {prep.founder.recentHook}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[#F2D694] bg-[#FEF7E6]/70 p-3.5">
                  <p className="font-semibold text-[#111827]">
                    Your Top Shared Overlaps
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {prep.sharedTech.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-white px-2.5 py-0.5 font-medium text-[#A16B12] ring-1 ring-[#F2D694]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-slate-700">
                    Lead with: <strong>{prep.topProject}</strong>
                  </p>
                </div>

                <div>
                  <p className="font-semibold text-slate-900">
                    3 Sharp Questions to Ask
                  </p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-slate-700">
                    {prep.questions.map((q, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {q}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => handleDownloadIcs(prepMeeting)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E5DF] px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .ics
                </button>
                <button
                  type="button"
                  onClick={() => setPrepMeeting(null)}
                  className="rounded-lg bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Add / Edit Meeting Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E7E5DF] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                {editingId ? "Edit Coffee Chat" : "Schedule Coffee Chat"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-medium text-slate-700">
                    Founder Name *
                  </label>
                  <input
                    required
                    value={founderName}
                    onChange={(e) => setFounderName(e.target.value)}
                    placeholder="e.g. Soham Ganatra"
                    className="mt-1 w-full rounded-lg border border-[#E7E5DF] px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">
                    Company *
                  </label>
                  <input
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Composio"
                    className="mt-1 w-full rounded-lg border border-[#E7E5DF] px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-medium text-slate-700">Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E7E5DF] px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
                <div>
                  <label className="font-medium text-slate-700">Time</label>
                  <input
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="4:00 PM IST"
                    className="mt-1 w-full rounded-lg border border-[#E7E5DF] px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                  />
                </div>
              </div>

              <div>
                <label className="font-medium text-slate-700">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as MeetingStatus)}
                  className="mt-1 w-full rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-2 outline-none focus:border-[#C88A1E]"
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="font-medium text-slate-700">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Agenda or talking points..."
                  className="mt-1 w-full rounded-lg border border-[#E7E5DF] p-2.5 outline-none focus:border-[#C88A1E]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#E7E5DF] px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#111827] px-4 py-2 font-semibold text-white hover:bg-[#1F2937]"
                >
                  Save Meeting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
