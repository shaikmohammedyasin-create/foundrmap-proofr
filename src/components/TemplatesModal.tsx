"use client";

import React, { useEffect, useState } from "react";
import { Check, Plus, Trash2, X } from "lucide-react";
import {
  BUILT_IN_TEMPLATES,
  loadCustomTemplates,
  saveCustomTemplates,
} from "@/lib/storage";
import type { EmailTemplate } from "@/types";

interface TemplatesModalProps {
  open: boolean;
  onClose: () => void;
  onApplyTemplate: (tpl: EmailTemplate) => void;
}

const VARIABLES = [
  "{{founder_first_name}}",
  "{{company}}",
  "{{shared_hook}}",
  "{{user_name}}",
  "{{user_highlight}}",
];

export function TemplatesModal({
  open,
  onClose,
  onApplyTemplate,
}: TemplatesModalProps) {
  const [customTemplates, setCustomTemplates] = useState<EmailTemplate[]>([]);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("Quick note — {{company}}");
  const [body, setBody] = useState(
    `Hi {{founder_first_name}},\n\nBeen following {{shared_hook}}.\n\nI'm {{user_name}} ({{user_highlight}}) and would love to connect.\n\nBest,\n{{user_name}}`
  );

  useEffect(() => {
    if (open) {
      setCustomTemplates(loadCustomTemplates());
    }
  }, [open]);

  if (!open) return null;

  const allTemplates = [...BUILT_IN_TEMPLATES, ...customTemplates];

  const handleSaveNew = () => {
    if (!name.trim() || !subject.trim() || !body.trim()) return;
    const newTpl: EmailTemplate = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      description: "Custom reusable template",
      subject: subject.trim(),
      body: body.trim(),
      isBuiltIn: false,
    };
    const next = [...customTemplates, newTpl];
    setCustomTemplates(next);
    saveCustomTemplates(next);
    setName("");
    setCreating(false);
  };

  const handleDeleteCustom = (id: string) => {
    const next = customTemplates.filter((t) => t.id !== id);
    setCustomTemplates(next);
    saveCustomTemplates(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-[1px]">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Reusable Outreach Templates (Free)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Apply a starter or custom template with live founder & resume
              variables.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close templates modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
              <span>Variables:</span>
              {VARIABLES.map((v) => (
                <code
                  key={v}
                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-slate-700"
                >
                  {v}
                </code>
              ))}
            </div>
            {!creating && (
              <button
                type="button"
                onClick={() => setCreating(true)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                New Template
              </button>
            )}
          </div>

          {creating && (
            <div className="space-y-3 rounded-xl border border-[#F2D694] bg-[#FEF7E6]/70 p-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Template name (e.g. YC Founder Warm Intro)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 outline-none focus:border-[#C88A1E]"
              />
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject line..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-[#C88A1E]"
              />
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs leading-relaxed text-slate-800 outline-none focus:border-[#C88A1E]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNew}
                  className="rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F2937]"
                >
                  Save Template
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {allTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {tpl.name}
                      </h3>
                      {tpl.isBuiltIn ? (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                          Starter
                        </span>
                      ) : (
                        <span className="rounded bg-[#FEF7E6] px-1.5 py-0.5 text-[10px] font-medium text-[#784F0B]">
                          Custom
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {tpl.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!tpl.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustom(tpl.id)}
                        aria-label={`Delete ${tpl.name}`}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onApplyTemplate(tpl);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F2937]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Apply
                    </button>
                  </div>
                </div>
                <p className="mt-2 truncate rounded bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-600">
                  Subject: {tpl.subject}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
