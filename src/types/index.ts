export interface FounderEducation {
  institution: string;
  degree: string;
  gradYear?: string;
}

export interface EmailPatternCandidate {
  email: string;
  pattern: string;
  confidence: "High" | "Medium" | "Low";
  gravatarConfirmed?: boolean;
}

export interface FounderProfile {
  id: string;
  name: string;
  role: string;
  company: string;
  companyWebsite: string;
  domain: string;
  city: string;
  sector: string[];
  stage: "Seed" | "Series A" | "Series B" | "Growth" | "Bootstrapped";
  isHiring: boolean;
  oneLiner: string;
  techStack: string[];
  education: FounderEducation[];
  pastCompanies: string[];
  interests: string[];
  recentHook: string;
  linkedinUrl: string;
  emailPatterns: EmailPatternCandidate[];
  source: string;
  verifiedAt?: string;
}

export interface UserBackground {
  name: string;
  email: string;
  collegeAndCity: string;
  resumeFileName: string;
  rawResumeText: string;
  freeTimeBuilderNote: string;
  targetRoles: string[];
  targetDomains: string[];
  extractedFromResume: {
    education: string[];
    experience: string[];
    skills: string[];
    projects: string[];
  };
  extractedFromAnswers: {
    location: string[];
    interests: string[];
    targetDomains: string[];
  };
}

export interface ScoreBreakdown {
  techStackOverlap: number;
  domainAlignment: number;
  backgroundMatch: number;
  hiringAndStageSignal: number;
}

export interface MatchedFounder {
  founder: FounderProfile;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  matchReasons: string[];
  sharedTech: string[];
  sharedDomains: string[];
  sharedInterests: string[];
}

export type EmailTone = "Founder-to-Builder" | "Concise Technical" | "Coffee Chat";

export type TouchType =
  | "initial"
  | "followup_day3"
  | "followup_day7"
  | "followup_day14";

export type AIMode = "Ollama Local" | "Open-Source LLM" | "Zero-Key Grounded Mode";

export type PipelineStage =
  | "To Contact"
  | "Drafted"
  | "Scheduled"
  | "Test Sent"
  | "Replied"
  | "Coffee Chat";

export type MailProvider =
  | "Google Workspace"
  | "Microsoft 365"
  | "Zoho Mail"
  | "Email Forwarding"
  | "Custom Mail Server"
  | "None";

export interface TouchDraft {
  subject: string;
  body: string;
  groundedFactsUsed: string[];
  providerUsed: AIMode;
  lastPreviewUrl?: string;
  lastSentAt?: string;
}

export interface EmailDraftItem {
  founderId: string;
  founder: FounderProfile;
  matchScore: number;
  matchReasons: string[];
  subject: string;
  body: string;
  tone: EmailTone;
  groundedFactsUsed: string[];
  providerUsed: AIMode;
  stage: PipelineStage;
  sequences?: Partial<Record<TouchType, TouchDraft>>;
  lastSentMode?: "ethereal" | "self_smtp";
  lastPreviewUrl?: string;
  lastSentAt?: string;
  followUpDate?: string;
  notes?: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  subject: string;
  body: string;
  isBuiltIn?: boolean;
}

export type OutboxStatus = "Scheduled" | "Test Sent" | "Cancelled";

export interface ScheduledOutboxItem {
  id: string;
  founderId: string;
  founder: FounderProfile;
  subject: string;
  body: string;
  touchType: TouchType;
  scheduledDate: string; // YYYY-MM-DD
  timeWindow: string; // e.g. "10:15 AM – 2:15 PM IST"
  status: OutboxStatus;
  previewUrl?: string;
  createdAt: string;
}

export type MeetingStatus = "Upcoming" | "Completed" | "Cancelled";

export interface MeetingItem {
  id: string;
  founderId?: string;
  founderName: string;
  company: string;
  role: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "4:00 PM IST"
  notes?: string;
  status: MeetingStatus;
}
