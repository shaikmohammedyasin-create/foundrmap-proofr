#!/usr/bin/env node
/**
 * FoundrMap Companion Technical Founder OSINT Script
 *
 * Queries GitHub's public Events API (zero API key required, ToS-compliant)
 * to inspect public PushEvent commit author emails for technical founders
 * and triangulate company domain email formats.
 *
 * Usage:
 *   node scripts/discover_github_emails.mjs --user sohamganatra
 *   node scripts/discover_github_emails.mjs --help
 */

function printHelp() {
  console.log(`FoundrMap — Public GitHub Commit Email Discovery (Zero-Key)

Usage:
  node scripts/discover_github_emails.mjs --user <github-handle>

Options:
  --user <handle>   GitHub username to inspect public PushEvents
  --help            Show this help message
`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(0);
  }

  const userIdx = args.indexOf("--user");
  const handle =
    userIdx !== -1 && args[userIdx + 1] ? args[userIdx + 1].trim() : "";

  if (!handle) {
    printHelp();
    process.exit(1);
  }

  const url = `https://api.github.com/users/${encodeURIComponent(handle)}/events/public?per_page=50`;
  console.log(`Querying public GitHub events for @${handle}...`);

  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "FoundrMap-OSS-Discovery",
    },
  });

  if (!res.ok) {
    throw new Error(`GitHub API returned HTTP ${res.status} for @${handle}`);
  }

  const events = await res.json();
  const seen = new Map();

  for (const ev of events) {
    if (ev.type !== "PushEvent") continue;
    const commits = ev.payload?.commits || [];
    for (const c of commits) {
      const email = c.author?.email?.trim();
      if (!email || email.includes("users.noreply.github.com")) continue;
      const domain = email.split("@")[1] || "";
      if (!seen.has(email)) {
        seen.set(email, {
          author: c.author?.name || handle,
          email,
          domain,
          repo: ev.repo?.name || "",
        });
      }
    }
  }

  const rows = [...seen.values()];
  if (rows.length === 0) {
    console.log(
      `No non-noreply public commit emails found in recent PushEvents for @${handle}.`
    );
    return;
  }

  console.log(`\nFound ${rows.length} public non-noreply commit email(s):\n`);
  console.table(rows);
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
