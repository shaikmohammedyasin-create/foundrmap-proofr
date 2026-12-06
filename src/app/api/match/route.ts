import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import startupsData from "@/data/indian_startups.json";
import { matchFounders } from "@/lib/matching";
import type { FounderProfile, UserBackground } from "@/types";

const MatchRequestSchema = z.object({
  userBackground: z.object({
    name: z.string().default("Student Builder"),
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
  filters: z
    .object({
      search: z.string().optional(),
      city: z.string().optional(),
      sector: z.string().optional(),
      stage: z.string().optional(),
      hiringOnly: z.boolean().optional(),
      sortBy: z.enum(["score", "stage"]).optional(),
    })
    .optional(),
  customFounders: z.array(z.any()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = MatchRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid match request" },
        { status: 400 }
      );
    }

    const custom = Array.isArray(parsed.data.customFounders)
      ? (parsed.data.customFounders as FounderProfile[])
      : [];
    const founders = [...custom, ...(startupsData as FounderProfile[])];
    const matches = matchFounders(
      parsed.data.userBackground as UserBackground,
      founders,
      parsed.data.filters
    );

    const cities = Array.from(new Set(founders.map((f) => f.city))).sort();
    const sectors = Array.from(
      new Set(founders.flatMap((f) => f.sector))
    ).sort();
    const stages = ["Seed", "Series A", "Series B", "Growth", "Bootstrapped"];

    return NextResponse.json({
      total: matches.length,
      matches,
      facets: { cities, sectors, stages },
    });
  } catch (err) {
    console.error("match error:", err);
    return NextResponse.json(
      { error: "Failed to run matching engine" },
      { status: 500 }
    );
  }
}
