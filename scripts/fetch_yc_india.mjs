#!/usr/bin/env node
/**
 * Reproducible, ToS-compliant Indian Startup Sourcing Script
 * Source: yc-oss/api (https://github.com/yc-oss/api) — MIT / Public Read-Only JSON
 *
 * Usage:
 *   node scripts/fetch_yc_india.mjs
 */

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
];

async function main() {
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

  const preview = indiaActive.slice(0, 15).map((c) => ({
    name: c.name,
    website: c.website,
    batch: c.batch,
    one_liner: c.one_liner,
    locations: c.all_locations,
    isHiring: Boolean(c.isHiring),
    industries: c.industries,
  }));

  console.table(
    preview.map((p) => ({
      Name: p.name,
      Batch: p.batch,
      Hiring: p.isHiring,
      Location: p.locations,
    }))
  );
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
