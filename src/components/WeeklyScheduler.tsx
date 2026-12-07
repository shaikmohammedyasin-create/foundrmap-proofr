"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, Calendar, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import type { EmailDraftItem, ScheduledOutboxItem } from "@/types";

const DAYS = [
  { key: "Sun", label: "Sunday", defaultOn: false },
  { key: "Mon", label: "Monday", defaultOn: false },
  { key: "Tue", label: "Tuesday", defaultOn: true },
  { key: "Wed", label: "Wednesday", defaultOn: true },
  { key: "Thu", label: "Thursday", defaultOn: true },
  { key: "Fri", label: "Friday", defaultOn: true },
  { key: "Sat", label: "Saturday", defaultOn: false },
] as const;

interface WeeklySchedulerProps {
  drafts: EmailDraftItem[];
  onBack: () => void;
  onConfirmSchedule: (scheduledItems: ScheduledOutboxItem[]) => void;
}

export function WeeklyScheduler({
  drafts,
  onBack,
  onConfirmSchedule,
}: WeeklySchedulerProps) {
  const [activeDays, setActiveDays] = useState<Record<string, boolean>>({
    Sun: false,
    Mon: false,
    Tue: true,
    Wed: true,
    Thu: true,
    Fri: true,
    Sat: false,
  });
  const [startTime, setStartTime] = useState("10:15 AM");
  const [endTime, setEndTime] = useState("2:15 PM IST");
  const [dailyCap, setDailyCap] = useState(5);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const selectedDayKeys = useMemo(
    () => DAYS.filter((d) => activeDays[d.key]).map((d) => d.key),
    [activeDays]
  );

  const summaryDaysText = useMemo(() => {
    if (selectedDayKeys.length === 0) return "no days selected";
    if (selectedDayKeys.length === 1) return selectedDayKeys[0];
    return `${selectedDayKeys.slice(0, -1).join(", ")} and ${selectedDayKeys[selectedDayKeys.length - 1]}`;
  }, [selectedDayKeys]);

  const toggleDay = (key: string) => {
    setActiveDays((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleConfirm = () => {
    const daysToUse = selectedDayKeys.length > 0 ? selectedDayKeys : ["Tue"];
    const today = new Date();
    const items: ScheduledOutboxItem[] = drafts.map((d, idx) => {
      const dayOffset = (idx % daysToUse.length) + 1;
      const targetDate = new Date(today.getTime() + dayOffset * 86400000);
      const dateStr = targetDate.toISOString().slice(0, 10);
      return {
        id: `outbox-${d.founderId}-${Date.now()}-${idx}`,
        founderId: d.founderId,
        founder: d.founder,
        subject: d.subject,
        body: d.body,
        touchType: "initial",
        scheduledDate: dateStr,
        timeWindow: `${startTime} to ${endTime}`,
        status: "Scheduled",
        createdAt: new Date().toISOString(),
      };
    });
    setConfirmOpen(false);
    onConfirmSchedule(items);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-[#0038FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          {drafts.length} {drafts.length === 1 ? "email" : "emails"}
        </button>
        <span className="truncate text-xs text-slate-500">
          {drafts
            .slice(0, 3)
            .map((d) => d.founder.name.split(" ")[0])
            .join(", ")}
          {drafts.length > 3 ? ` +${drafts.length - 3} more` : ""}
        </span>
      </div>

      {/* Scheduler Card */}
      <div className="space-y-5 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              When should these emails start?
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              This week Â· Monâ€“Sun
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#0038FF]">
            <Calendar className="h-3 w-3" />
            Weekly Cadence
          </span>
        </div>

        {/* Time Window & Daily Cap */}
        <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5E7EB] bg-slate-50/70 p-3.5 sm:grid-cols-3">
          <div>
            <label className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <Clock className="h-3 w-3" /> Start Time
            </label>
            <select
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              <option value="9:30 AM">9:30 AM</option>
              <option value="10:15 AM">10:15 AM</option>
              <option value="11:00 AM">11:00 AM</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-500">
              End Time
            </label>
            <select
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            >
              <option value="1:00 PM IST">1:00 PM IST</option>
              <option value="2:15 PM IST">2:15 PM IST</option>
              <option value="5:00 PM IST">5:00 PM IST</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-500">
              Daily Cap
            </label>
            <input
              type="number"
              min={1}
              max={25}
              value={dailyCap}
              onChange={(e) => setDailyCap(Number(e.target.value) || 5)}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
            />
          </div>
        </div>

        {/* Day-by-Day Interactive Toggles */}
        <div className="divide-y divide-slate-100 rounded-xl border border-[#E5E7EB]">
          {DAYS.map((day) => {
            const on = activeDays[day.key];
            return (
              <div
                key={day.key}
                className="flex items-center justify-between px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-900">
                    {day.key}
                  </span>
                  <span className="ml-2 text-slate-500">
                    {on ? `${startTime} to ${endTime}` : "Paused"}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={`Toggle ${day.label}`}
                  onClick={() => toggleDay(day.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    on ? "bg-[#0038FF]" : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      on ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <p className="text-center text-xs font-medium text-slate-600">
          {drafts.length} {drafts.length === 1 ? "email" : "emails"} across{" "}
          <strong className="text-slate-900">{summaryDaysText}</strong>
        </p>

        <button
          type="button"
          disabled={selectedDayKeys.length === 0 || drafts.length === 0}
          onClick={() => setConfirmOpen(true)}
          className="w-full rounded-xl bg-[#0038FF] py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#002ED6] disabled:opacity-50"
        >
          Schedule {drafts.length} {drafts.length === 1 ? "email" : "emails"}
        </button>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-slate-900">
              Schedule {drafts.length}{" "}
              {drafts.length === 1 ? "email" : "emails"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Queuing across <strong>{summaryDaysText}</strong> ({startTime} to{" "}
              {endTime}, max {dailyCap}/day).
            </p>
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Safe Sandbox Mode: emails are queued for Ethereal test preview
                and never sent to real founders.
              </span>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Change days
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0038FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#002ED6]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Schedule emails
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
