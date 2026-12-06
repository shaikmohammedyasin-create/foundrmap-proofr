import { describe, expect, it } from "vitest";
import startupsData from "@/data/indian_startups.json";
import { matchFounders } from "@/lib/matching";
import { SAMPLE_STUDENT_PROFILE } from "@/lib/storage";
import type { FounderProfile } from "@/types";

describe("Hybrid Matching Engine", () => {
  const founders = startupsData as FounderProfile[];

  it("loads 200+ Indian startups and ranks them descending by score", () => {
    expect(founders.length).toBeGreaterThanOrEqual(200);
    const ranked = matchFounders(SAMPLE_STUDENT_PROFILE, founders);
    expect(ranked.length).toBe(founders.length);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].score).toBeGreaterThanOrEqual(ranked[i].score);
    }
    expect(ranked[0].matchReasons.length).toBeGreaterThan(0);
    expect(ranked[0].matchReasons.length).toBeLessThanOrEqual(3);
  });

  it("applies city, hiringOnly, and search filters accurately", () => {
    const bengaluruHiring = matchFounders(SAMPLE_STUDENT_PROFILE, founders, {
      city: "Bengaluru",
      hiringOnly: true,
    });
    expect(bengaluruHiring.length).toBeGreaterThan(0);
    for (const item of bengaluruHiring) {
      expect(item.founder.city).toBe("Bengaluru");
      expect(item.founder.isHiring).toBe(true);
    }

    const composioOnly = matchFounders(SAMPLE_STUDENT_PROFILE, founders, {
      search: "Composio",
    });
    expect(composioOnly.some((m) => m.founder.company === "Composio")).toBe(
      true
    );
  });
});
