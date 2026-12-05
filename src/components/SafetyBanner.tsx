import React from "react";
import { ShieldAlert } from "lucide-react";

export function SafetyBanner({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 ${className}`}
    >
      <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
      <span>
        <strong>Test Mode Active</strong> — Emails are sent to{" "}
        <span className="font-medium underline decoration-amber-400">
          Ethereal Sandbox
        </span>{" "}
        (or your own test email), never to real founders.
      </span>
    </div>
  );
}
