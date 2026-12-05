import { resolveMx } from "dns/promises";
import type { EmailPatternCandidate, MailProvider } from "@/types";

export function generateEmailPatterns(
  founderName: string,
  domain: string
): EmailPatternCandidate[] {
  const cleanDomain = domain
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .trim();

  const parts = founderName
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const first = parts[0] || "founder";
  const last = parts.length > 1 ? parts[parts.length - 1] : "";

  const candidates: EmailPatternCandidate[] = [
    {
      email: `${first}@${cleanDomain}`,
      pattern: "first@domain",
      confidence: "High",
    },
  ];

  if (last) {
    candidates.push(
      {
        email: `${first}.${last}@${cleanDomain}`,
        pattern: "first.last@domain",
        confidence: "Medium",
      },
      {
        email: `${first[0]}.${last}@${cleanDomain}`,
        pattern: "f.last@domain",
        confidence: "Low",
      },
      {
        email: `${first}${last}@${cleanDomain}`,
        pattern: "firstlast@domain",
        confidence: "Low",
      }
    );
  }

  return candidates;
}

export function detectMailProvider(
  mxRecords: { exchange: string; priority: number }[]
): MailProvider {
  if (mxRecords.length === 0) return "None";
  const hosts = mxRecords.map((r) => r.exchange.toLowerCase()).join(" ");
  if (hosts.includes("google.com") || hosts.includes("googlemail.com")) {
    return "Google Workspace";
  }
  if (
    hosts.includes("outlook.com") ||
    hosts.includes("protection.outlook.com")
  ) {
    return "Microsoft 365";
  }
  if (hosts.includes("zoho.com") || hosts.includes("zoho.in")) {
    return "Zoho Mail";
  }
  if (
    hosts.includes("improvmx") ||
    hosts.includes("forwardemail") ||
    hosts.includes("cloudflare")
  ) {
    return "Email Forwarding";
  }
  return "Custom Mail Server";
}

export interface MxVerificationResult {
  domain: string;
  mxValid: boolean;
  mailProvider: MailProvider;
  recommendedEmail: string;
  mxRecords: { exchange: string; priority: number }[];
  candidates: EmailPatternCandidate[];
  costEstimateNote: string;
  costNote: string;
  disclaimer: string;
}

const COST_ESTIMATE_NOTE = "$0.00 (Live DNS MX + Pattern Inference)";
const VERIFY_DISCLAIMER =
  "DNS MX confirms the domain accepts email. For mailbox-level SMTP verification without sending, use open-source reacherhq/check-if-email-exists (see scripts/verify_emails_smtp.mjs). FoundrMap never emails real founders.";

export async function verifyDomainMx(
  domain: string,
  founderName: string
): Promise<MxVerificationResult> {
  const cleanDomain = domain
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .trim();

  const candidates = generateEmailPatterns(founderName, cleanDomain);
  const recommendedEmail = candidates[0]?.email || `founder@${cleanDomain}`;

  try {
    const records = await resolveMx(cleanDomain);
    const sorted = [...records]
      .sort((a, b) => a.priority - b.priority)
      .map((r) => ({ exchange: r.exchange, priority: r.priority }));
    const mxValid = sorted.length > 0;
    return {
      domain: cleanDomain,
      mxValid,
      mailProvider: detectMailProvider(sorted),
      recommendedEmail,
      mxRecords: sorted,
      candidates,
      costEstimateNote: COST_ESTIMATE_NOTE,
      costNote: "$0 local DNS MX check (Node.js dns/promises)",
      disclaimer: VERIFY_DISCLAIMER,
    };
  } catch {
    try {
      const dohRes = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(cleanDomain)}&type=MX`,
        { signal: AbortSignal.timeout(4000) }
      );
      if (dohRes.ok) {
        const doh = (await dohRes.json()) as {
          Answer?: { data?: string }[];
        };
        const mxRecords = (doh.Answer || [])
          .map((a) => {
            const parts = (a.data || "").trim().split(/\s+/);
            const priority = Number(parts[0]) || 10;
            const exchange = (parts[1] || "").replace(/\.$/, "");
            return { priority, exchange };
          })
          .filter((r) => Boolean(r.exchange))
          .sort((a, b) => a.priority - b.priority);

        if (mxRecords.length > 0) {
          return {
            domain: cleanDomain,
            mxValid: true,
            mailProvider: detectMailProvider(mxRecords),
            recommendedEmail,
            mxRecords,
            candidates,
            costEstimateNote: COST_ESTIMATE_NOTE,
            costNote: "$0 DNS-over-HTTPS MX check (dns.google fallback)",
            disclaimer: VERIFY_DISCLAIMER,
          };
        }
      }
    } catch {
      // ignore DoH fallback error
    }

    return {
      domain: cleanDomain,
      mxValid: false,
      mailProvider: "None",
      recommendedEmail,
      mxRecords: [],
      candidates,
      costEstimateNote: COST_ESTIMATE_NOTE,
      costNote: "$0 local DNS MX check (Node.js dns/promises)",
      disclaimer:
        "No MX records returned or DNS lookup timed out. Patterns are inferred from public naming conventions only.",
    };
  }
}
