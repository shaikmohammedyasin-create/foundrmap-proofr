#!/usr/bin/env node
/**
 * FoundrMap Companion CLI — DNS MX + Open-Source SMTP Verification Guide
 *
 * Demonstrates:
 *  1. Zero-key DNS MX record verification using Node.js `dns/promises`
 *  2. Cost-per-1,000 verification math ($0 local/OSS vs paid APIs)
 *  3. How to pair with `reacherhq/check-if-email-exists` (MIT Rust CLI/Docker)
 *     or `AfterShip/email-verifier` (MIT Go) for full SMTP RCPT TO checks.
 *
 * Usage:
 *   node scripts/verify_emails_smtp.mjs sarvam.ai composio.dev zerodha.com
 */

import { resolveMx } from "dns/promises";

const DEFAULT_DOMAINS = ["sarvam.ai", "composio.dev", "zerodha.com", "razorpay.com"];

async function checkDomain(domain) {
  try {
    const records = await resolveMx(domain);
    const sorted = [...records].sort((a, b) => a.priority - b.priority);
    return {
      domain,
      mxValid: sorted.length > 0,
      primaryMx: sorted[0]?.exchange || "N/A",
      recordCount: sorted.length,
    };
  } catch (err) {
    return {
      domain,
      mxValid: false,
      primaryMx: err.code || "LOOKUP_FAILED",
      recordCount: 0,
    };
  }
}

async function main() {
  const domains = process.argv.slice(2);
  const targets = domains.length > 0 ? domains : DEFAULT_DOMAINS;

  console.log("FoundrMap — Zero-Key DNS MX Verification Check\n");
  const results = await Promise.all(targets.map(checkDomain));
  console.table(results);

  console.log("\n--- Cost-Per-1,000 Verifications Comparison ---");
  console.log("• Node.js dns/promises MX Check:          $0.00 / 1,000 domains");
  console.log("• reacherhq/check-if-email-exists (OSS): $0.00 / 1,000 emails (self-hosted Docker/CLI)");
  console.log("• Paid SaaS Verifiers (Hunter/ZeroBounce): ~$8–$49 / 1,000 emails");
  console.log(
    "\nProduction SMTP Tip: Run `docker run -p 8080:8080 reacherhq/backend:latest` to perform non-sending SMTP RCPT TO + catch-all checks locally."
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
