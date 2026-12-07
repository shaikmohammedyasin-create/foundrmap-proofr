import type {
  EmailDraftItem,
  EmailTemplate,
  FounderProfile,
  MeetingItem,
  ScheduledOutboxItem,
  UserBackground,
} from "@/types";

const STORAGE_KEYS = {
  USER_BACKGROUND: "foundrmap_user_background_v1",
  SELECTED_FOUNDER_IDS: "foundrmap_selected_ids_v1",
  DRAFTS_AND_PIPELINE: "foundrmap_drafts_pipeline_v1",
  CUSTOM_TEMPLATES: "foundrmap_custom_templates_v1",
  CUSTOM_FOUNDERS: "foundrmap_custom_founders_v1",
  OUTBOX_ITEMS: "foundrmap_outbox_v1",
  MEETINGS: "foundrmap_meetings_v1",
} as const;

export const SAMPLE_MEETINGS: MeetingItem[] = [
  {
    id: "mtg-sample-1",
    founderId: "composio-soham",
    founderName: "Soham Ganatra",
    company: "Composio",
    role: "Co-Founder & CEO",
    date: "2026-12-09",
    time: "4:00 PM IST",
    notes: "Discuss Agentic RAG eval CLI + SWE-Kit integrations",
    status: "Upcoming",
  },
  {
    id: "mtg-sample-2",
    founderId: "sarvam-ai-pratyush",
    founderName: "Pratyush Kumar",
    company: "Sarvam AI",
    role: "Co-Founder",
    date: "2026-12-15",
    time: "11:30 AM IST",
    notes: "15-min coffee chat on Indic voice AI & inference",
    status: "Upcoming",
  },
];

export const BUILT_IN_TEMPLATES: EmailTemplate[] = [
  {
    id: "tpl-builder-founder",
    name: "Builder-to-Founder",
    description: "Warm, project-led cold email highlighting shared tech.",
    subject: "Building for {{company}} — {{user_name}}",
    body: `Hi {{founder_first_name}},

Loved seeing {{shared_hook}}.

I'm {{user_name}}, and lately I've been focused on {{user_highlight}}. Because {{company}} is solving hard problems in this space, I'd love to contribute on your engineering team or share a quick demo of what I've built.

Best,
{{user_name}}`,
    isBuiltIn: true,
  },
  {
    id: "tpl-tech-feedback",
    name: "Technical Feedback Hook",
    description: "Short note offering concrete product/engineering observations.",
    subject: "Quick technical note on {{company}}",
    body: `Hi {{founder_first_name}},

Been digging into {{company}} and especially {{shared_hook}}.

For context, I'm {{user_name}} ({{user_highlight}}). Would love to share 2 quick observations from a builder's perspective and learn where your team is focusing next.

Best,
{{user_name}}`,
    isBuiltIn: true,
  },
  {
    id: "tpl-coffee-chat",
    name: "15-Min Coffee Chat",
    description: "Low-pressure virtual coffee chat request for early-career builders.",
    subject: "Quick 15-min question about {{company}}",
    body: `Hi {{founder_first_name}},

Hope your week is going well. I'm {{user_name}} ({{user_highlight}}) and have been following {{shared_hook}}.

If you ever have 15 minutes for a virtual coffee chat, I'd love to hear how you thought about your early product & engineering bets at {{company}}.

Warmly,
{{user_name}}`,
    isBuiltIn: true,
  },
];

export const SAMPLE_STUDENT_PROFILE: UserBackground = {
  name: "Aarav Sharma",
  email: "aarav.sharma@student.example.edu",
  collegeAndCity: "B.Tech CSE, IIIT Hyderabad / Bengaluru",
  resumeFileName: "Aarav_Sharma_Resume_2026.pdf",
  rawResumeText: `Aarav Sharma
aarav.sharma@student.example.edu | Hyderabad & Bengaluru
Education: B.Tech Computer Science & Engineering, IIIT Hyderabad (2022–2026)
Experience: Software Engineering Intern at a Bengaluru B2B SaaS startup (built FastAPI microservices & Next.js dashboard)
Skills: Python, TypeScript, Next.js, React, FastAPI, PostgreSQL, Docker, PyTorch, Open Source
Projects:
- Built an open-source Agentic RAG evaluation CLI in Python & FastAPI (320+ GitHub stars)
- Built a real-time UPI expense categorizer with Next.js, TypeScript, and PostgreSQL`,
  freeTimeBuilderNote:
    "Building open-source developer tools, LLM agent evals, and full-stack Next.js + FastAPI apps on weekends.",
  targetRoles: ["Software Engineering Intern", "Founding Engineer", "AI Engineer"],
  targetDomains: ["AI/GenAI", "Developer Tools", "SaaS", "Fintech"],
  extractedFromResume: {
    education: ["B.Tech Computer Science & Engineering, IIIT Hyderabad (2022–2026)"],
    experience: [
      "Software Engineering Intern at Bengaluru B2B SaaS startup (FastAPI + Next.js)",
    ],
    skills: [
      "Python",
      "TypeScript",
      "Next.js",
      "React",
      "FastAPI",
      "PostgreSQL",
      "Docker",
      "PyTorch",
    ],
    projects: [
      "Open-source Agentic RAG evaluation CLI in Python & FastAPI (320+ GitHub stars)",
      "Real-time UPI expense categorizer with Next.js, TypeScript & PostgreSQL",
    ],
  },
  extractedFromAnswers: {
    location: ["Hyderabad", "Bengaluru"],
    interests: ["Open Source", "Agentic AI", "Developer Tools"],
    targetDomains: ["AI/GenAI", "Developer Tools", "SaaS", "Fintech"],
  },
};

export function loadUserBackground(): UserBackground | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.USER_BACKGROUND);
    return raw ? (JSON.parse(raw) as UserBackground) : null;
  } catch {
    return null;
  }
}

export function saveUserBackground(bg: UserBackground): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.USER_BACKGROUND,
      JSON.stringify(bg)
    );
  } catch {
    // ignore quota errors
  }
}

export function loadSelectedFounderIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SELECTED_FOUNDER_IDS);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveSelectedFounderIds(ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.SELECTED_FOUNDER_IDS,
      JSON.stringify(ids)
    );
  } catch {
    // ignore
  }
}

export function loadDraftsPipeline(): EmailDraftItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.DRAFTS_AND_PIPELINE);
    return raw ? (JSON.parse(raw) as EmailDraftItem[]) : [];
  } catch {
    return [];
  }
}

export function saveDraftsPipeline(items: EmailDraftItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.DRAFTS_AND_PIPELINE,
      JSON.stringify(items)
    );
  } catch {
    // ignore
  }
}

export function loadCustomTemplates(): EmailTemplate[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CUSTOM_TEMPLATES);
    return raw ? (JSON.parse(raw) as EmailTemplate[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomTemplates(templates: EmailTemplate[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.CUSTOM_TEMPLATES,
      JSON.stringify(templates)
    );
  } catch {
    // ignore
  }
}

export function loadCustomFounders(): FounderProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.CUSTOM_FOUNDERS);
    return raw ? (JSON.parse(raw) as FounderProfile[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomFounders(founders: FounderProfile[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.CUSTOM_FOUNDERS,
      JSON.stringify(founders)
    );
  } catch {
    // ignore
  }
}

export function loadOutbox(): ScheduledOutboxItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.OUTBOX_ITEMS);
    return raw ? (JSON.parse(raw) as ScheduledOutboxItem[]) : [];
  } catch {
    return [];
  }
}

export function saveOutbox(items: ScheduledOutboxItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.OUTBOX_ITEMS, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export function loadMeetings(): MeetingItem[] {
  if (typeof window === "undefined") return SAMPLE_MEETINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.MEETINGS);
    return raw ? (JSON.parse(raw) as MeetingItem[]) : SAMPLE_MEETINGS;
  } catch {
    return SAMPLE_MEETINGS;
  }
}

export function saveMeetings(items: MeetingItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.MEETINGS, JSON.stringify(items));
  } catch {
    // ignore
  }
}

export interface WorkspaceBackup {
  version: 1;
  exportedAt: string;
  userBackground: UserBackground | null;
  selectedFounderIds: string[];
  draftsPipeline: EmailDraftItem[];
  customTemplates: EmailTemplate[];
  customFounders: FounderProfile[];
  outbox?: ScheduledOutboxItem[];
  meetings?: MeetingItem[];
}

export function exportWorkspaceJson(): string {
  const payload: WorkspaceBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    userBackground: loadUserBackground(),
    selectedFounderIds: loadSelectedFounderIds(),
    draftsPipeline: loadDraftsPipeline(),
    customTemplates: loadCustomTemplates(),
    customFounders: loadCustomFounders(),
    outbox: loadOutbox(),
    meetings: loadMeetings(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importWorkspaceJson(rawJson: string): WorkspaceBackup {
  const parsed = JSON.parse(rawJson) as Partial<WorkspaceBackup>;
  if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
    throw new Error("Invalid FoundrMap backup file (expected version: 1).");
  }
  if (parsed.userBackground) saveUserBackground(parsed.userBackground);
  if (Array.isArray(parsed.selectedFounderIds)) {
    saveSelectedFounderIds(parsed.selectedFounderIds);
  }
  if (Array.isArray(parsed.draftsPipeline)) {
    saveDraftsPipeline(parsed.draftsPipeline);
  }
  if (Array.isArray(parsed.customTemplates)) {
    saveCustomTemplates(parsed.customTemplates);
  }
  if (Array.isArray(parsed.customFounders)) {
    saveCustomFounders(parsed.customFounders);
  }
  if (Array.isArray(parsed.outbox)) {
    saveOutbox(parsed.outbox);
  }
  if (Array.isArray(parsed.meetings)) {
    saveMeetings(parsed.meetings);
  }
  return parsed as WorkspaceBackup;
}

export function clearAllFoundrMapStorage(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEYS.USER_BACKGROUND);
  window.localStorage.removeItem(STORAGE_KEYS.SELECTED_FOUNDER_IDS);
  window.localStorage.removeItem(STORAGE_KEYS.DRAFTS_AND_PIPELINE);
  window.localStorage.removeItem(STORAGE_KEYS.CUSTOM_FOUNDERS);
  window.localStorage.removeItem(STORAGE_KEYS.OUTBOX_ITEMS);
  window.localStorage.removeItem(STORAGE_KEYS.MEETINGS);
}
