"use client";

import React, { useState } from "react";
import { Plus, X } from "lucide-react";

interface FactChipsProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  tone?: "slate" | "blue";
}

export function FactChips({
  label,
  items,
  onChange,
  placeholder = "Add tag...",
  tone = "slate",
}: FactChipsProps) {
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);

  const handleAdd = () => {
    const val = draft.trim();
    if (val && !items.includes(val)) {
      onChange([...items, val]);
    }
    setDraft("");
    setAdding(false);
  };

  const handleRemove = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const chipStyle =
    tone === "blue"
      ? "border-[#F2D694] bg-[#FEF7E6]/70 text-[#784F0B]"
      : "border-slate-200 bg-slate-50 text-slate-700";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#A16B12] hover:text-[#784F0B]"
          >
            <Plus className="h-3 w-3" />
            Add
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {items.length === 0 && !adding && (
          <span className="text-xs italic text-slate-400">
            None detected yet
          </span>
        )}
        {items.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className={`inline-flex items-start gap-1.5 rounded-lg border px-2.5 py-1 text-left text-xs font-medium leading-snug ${chipStyle}`}
          >
            <span className="whitespace-normal break-words">{item}</span>
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              aria-label={`Remove ${item}`}
              className="mt-0.5 shrink-0 rounded-sm p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        {adding && (
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAdd();
                } else if (e.key === "Escape") {
                  setAdding(false);
                  setDraft("");
                }
              }}
              placeholder={placeholder}
              autoFocus
              className="h-6 w-36 rounded border border-[#C88A1E] bg-white px-2 text-xs text-slate-900 outline-none focus:ring-1 focus:ring-[#C88A1E]"
            />
            <button
              type="button"
              onClick={handleAdd}
              className="rounded bg-[#111827] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[#1F2937]"
            >
              Save
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
