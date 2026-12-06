import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateTailoredColdEmail } from "@/lib/ai/provider";
import type {
  EmailTone,
  FounderProfile,
  TouchType,
  UserBackground,
} from "@/types";

const GenerateEmailSchema = z.object({
  userBackground: z.object({
    name: z.string().min(1),
    email: z.string().default(""),
    collegeAndCity: z.string().default(""),
    resumeFileName: z.string().default(""),
    rawResumeText: z.string().default(""),
    freeTimeBuilderNote: z.string().default(""),
    targetRoles: z.array(z.string()).default([]),
    targetDomains: z.array(z.string()).default([]),
    extractedFromResume: z.object({
      education: z.array(z.string()).default([]),
      experience: z.array(z.string()).default([]),
      skills: z.array(z.string()).default([]),
      projects: z.array(z.string()).default([]),
    }),
    extractedFromAnswers: z.object({
      location: z.array(z.string()).default([]),
      interests: z.array(z.string()).default([]),
      targetDomains: z.array(z.string()).default([]),
    }),
  }),
  founder: z.object({
    id: z.string(),
    name: z.string(),
    role: z.string(),
    company: z.string(),
    companyWebsite: z.string(),
    domain: z.string(),
    city: z.string(),
    sector: z.array(z.string()),
    stage: z.enum(["Seed", "Series A", "Series B", "Growth", "Bootstrapped"]),
    isHiring: z.boolean(),
    oneLiner: z.string(),
    techStack: z.array(z.string()),
    education: z.array(
      z.object({
        institution: z.string(),
        degree: z.string(),
        gradYear: z.string().optional(),
      })
    ),
    pastCompanies: z.array(z.string()),
    interests: z.array(z.string()),
    recentHook: z.string(),
    linkedinUrl: z.string(),
    emailPatterns: z.array(
      z.object({
        email: z.string(),
        pattern: z.string(),
        confidence: z.enum(["High", "Medium", "Low"]),
      })
    ),
    source: z.string(),
  }),
  tone: z
    .enum(["Founder-to-Builder", "Concise Technical", "Coffee Chat"])
    .default("Founder-to-Builder"),
  touchType: z
    .enum(["initial", "followup_day3", "followup_day7", "followup_day14"])
    .default("initial"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = GenerateEmailSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid generate request" },
        { status: 400 }
      );
    }

    const result = await generateTailoredColdEmail({
      userBackground: parsed.data.userBackground as UserBackground,
      founder: parsed.data.founder as FounderProfile,
      tone: parsed.data.tone as EmailTone,
      touchType: parsed.data.touchType as TouchType,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("generate-email error:", err);
    return NextResponse.json(
      { error: "Failed to generate email" },
      { status: 500 }
    );
  }
}
