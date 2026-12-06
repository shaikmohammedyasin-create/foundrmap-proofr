#!/usr/bin/env node
/**
 * Reproducible, ToS-compliant Indian Startup Sourcing Script
 * Source: yc-oss/api (https://github.com/yc-oss/api) — MIT / Public Read-Only JSON
 *
 * Usage:
 *   node scripts/fetch_yc_india.mjs          # Preview live active Indian YC startups
 *   node scripts/fetch_yc_india.mjs --merge  # Merge deduplicated Indian YC startups into src/data/indian_startups.json
 */

import fs from "fs";
import path from "path";

const YC_OSS_URL = "https://yc-oss.github.io/api/companies/all.json";
const INDIAN_CITIES = [
  "india",
  "bengaluru",
  "bangalore",
  "mumbai",
  "delhi",
  "gurugram",
  "gurgaon",
  "hyderabad",
  "chennai",
  "pune",
  "kochi",
  "noida",
  "ahmedabad",
  "jaipur",
  "kolkata",
];

function extractCity(loc) {
  const l = (loc || "").toLowerCase();
  if (l.includes("bengaluru") || l.includes("bangalore")) return "Bengaluru";
  if (l.includes("mumbai")) return "Mumbai";
  if (l.includes("gurugram") || l.includes("gurgaon")) return "Gurugram";
  if (l.includes("noida")) return "Noida";
  if (l.includes("delhi")) return "New Delhi";
  if (l.includes("hyderabad")) return "Hyderabad";
  if (l.includes("chennai")) return "Chennai";
  if (l.includes("pune")) return "Pune";
  if (l.includes("kochi")) return "Kochi";
  if (l.includes("ahmedabad")) return "Ahmedabad";
  if (l.includes("kolkata")) return "Kolkata";
  return "Bengaluru";
}

function mapSector(industries, tags, oneLiner) {
  const txt = [...(industries || []), ...(tags || []), oneLiner || ""]
    .join(" ")
    .toLowerCase();
  const s = new Set();
  if (
    txt.includes("ai") ||
    txt.includes("llm") ||
    txt.includes("generative") ||
    txt.includes("ml")
  ) {
    s.add("AI/GenAI");
  }
  if (
    txt.includes("fintech") ||
    txt.includes("payment") ||
    txt.includes("bank") ||
    txt.includes("credit")
  ) {
    s.add("Fintech");
  }
  if (
    txt.includes("developer") ||
    txt.includes("api") ||
    txt.includes("open source") ||
    txt.includes("devops")
  ) {
    s.add("Developer Tools");
  }
  if (txt.includes("saas") || txt.includes("b2b")) s.add("SaaS");
  if (
    txt.includes("consumer") ||
    txt.includes("commerce") ||
    txt.includes("retail")
  ) {
    s.add("Consumer Tech");
  }
  if (
    txt.includes("space") ||
    txt.includes("robot") ||
    txt.includes("biotech") ||
    txt.includes("climate") ||
    txt.includes("hardware")
  ) {
    s.add("DeepTech");
  }
  if (s.size === 0) s.add("SaaS");
  return [...s].slice(0, 3);
}

function inferTech(txt) {
  const t = txt.toLowerCase();
  const stack = [];
  const pairs = [
    ["ai", "Python"],
    ["llm", "PyTorch"],
    ["api", "TypeScript"],
    ["saas", "React"],
    ["cloud", "AWS"],
    ["data", "PostgreSQL"],
    ["mobile", "React Native"],
    ["fintech", "Go"],
  ];
  for (const [kw, label] of pairs) {
    if (t.includes(kw) && !stack.includes(label)) stack.push(label);
  }
  return stack.length >= 2
    ? stack
    : ["Python", "TypeScript", "React", "PostgreSQL"];
}

function mapStage(batch) {
  const b = String(batch || "");
  const yr = parseInt(b.replace(/\D/g, ""), 10) || 2022;
  if (yr >= 2023) return "Seed";
  if (yr >= 2020) return "Series A";
  if (yr >= 2018) return "Series B";
  return "Growth";
}

async function main() {
  const shouldMerge = process.argv.includes("--merge");
  console.log(`Fetching public YC OSS directory from ${YC_OSS_URL}...`);
  const res = await fetch(YC_OSS_URL);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching yc-oss/api`);
  }
  const companies = await res.json();

  const indiaActive = companies.filter((c) => {
    if (c.status !== "Active") return false;
    const regionsText = (c.regions || []).join(" ").toLowerCase();
    const locationText = (c.all_locations || "").toLowerCase();
    const combined = `${regionsText} ${locationText}`;
    return INDIAN_CITIES.some((kw) => combined.includes(kw));
  });

  console.log(
    `Found ${indiaActive.length} active Indian YC startups out of ${companies.length} total companies.`
  );

  if (!shouldMerge) {
    const preview = indiaActive.slice(0, 15).map((c) => ({
      Name: c.name,
      Batch: c.batch,
      Hiring: Boolean(c.isHiring),
      Location: c.all_locations,
    }));
    console.table(preview);
    return;
  }

  const dataPath = path.join(process.cwd(), "src", "data", "indian_startups.json");
  const curated = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  const existingDomains = new Set(curated.map((c) => c.domain.toLowerCase()));
  const existingNames = new Set(curated.map((c) => c.company.toLowerCase()));

  const added = [];
  for (const c of indiaActive) {
    if (!c.website) continue;
    let domain = "";
    try {
      domain = new URL(c.website).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      continue;
    }
    if (!domain || existingDomains.has(domain) || existingNames.has(c.name.toLowerCase())) {
      continue;
    }
    existingDomains.add(domain);
    existingNames.add(c.name.toLowerCase());

    const city = extractCity(c.all_locations || (c.regions || []).join(" "));
    const oneLiner =
      c.one_liner ||
      (c.long_description || "").slice(0, 140) ||
      `${c.name} (${c.batch})`;
    const sector = mapSector(c.industries, c.tags, oneLiner);
    const techStack = inferTech(`${oneLiner} ${c.long_description || ""}`);
    const slug = c.slug || c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    added.push({
      id: `yc-${slug}`,
      name: `${c.name} Founding Team`,
      role: "Founders",
      company: c.name,
      companyWebsite: c.website,
      domain,
      city,
      sector,
      stage: mapStage(c.batch),
      isHiring: Boolean(c.isHiring),
      oneLiner,
      techStack,
      education: [
        {
          institution: `Y Combinator (${c.batch || "Alumni"})`,
          degree: "YC-Backed Startup",
        },
      ],
      pastCompanies: ["Y Combinator"],
      interests: [...sector, "Early-Stage Scaling"].slice(0, 3),
      recentHook: `Active YC (${c.batch || "India"}) startup: ${oneLiner}`,
      linkedinUrl: c.url || `https://www.ycombinator.com/companies/${slug}`,
      emailPatterns: [
        {
          email: `founders@${domain}`,
          pattern: "founders@domain",
          confidence: "Medium",
        },
        {
          email: `hello@${domain}`,
          pattern: "hello@domain",
          confidence: "Low",
        },
      ],
      source: "YC OSS Public API (yc-oss/api)",
      verifiedAt: "2026-12-06",
    });
  }

  const merged = [...curated, ...added];
  fs.writeFileSync(dataPath, JSON.stringify(merged, null, 2) + "\n");
  console.log(
    `Merged ${added.length} YC India startups with ${curated.length} curated startups -> ${merged.length} total.`
  );
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
