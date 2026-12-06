import { createHash } from "crypto";
import { resolveMx, resolveTxt } from "dns/promises";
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

export interface VerificationSignal {
  name: string;
  status: "pass" | "info" | "warn";
  detail: string;
}

export interface MxVerificationResult {
  domain: string;
  mxValid: boolean;
  mailProvider: MailProvider;
  recommendedEmail: string;
  mxRecords: { exchange: string; priority: number }[];
  spfPresent: boolean;
  dmarcPolicy: string | null;
  securityTxtEmailFound: string | null;
  deliverabilityScore: number;
  signals: VerificationSignal[];
  candidates: EmailPatternCandidate[];
  costEstimateNote: string;
  costNote: string;
  disclaimer: string;
}

const COST_ESTIMATE_NOTE =
  "$0.00 live (DNS MX + SPF/DMARC + Gravatar MD5); ~$1.50-$4.50/1k blended with self-hosted Reacher SMTP";
const VERIFY_DISCLAIMER =
  "Multi-signal zero-key check (DNS MX, SPF/DMARC, Gravatar MD5 identity hash, and security.txt). FoundrMap never emails real founders.";

async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms)),
  ]);
}

async function resolveMxWithFallback(
  domain: string
): Promise<{ exchange: string; priority: number }[]> {
  try {
    const records = await withTimeout(resolveMx(domain), 2500, []);
    if (records.length > 0) {
      return [...records]
        .sort((a, b) => a.priority - b.priority)
        .map((r) => ({ exchange: r.exchange, priority: r.priority }));
    }
  } catch {
    // fallback to DoH
  }

  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (res.ok) {
      const doh = (await res.json()) as { Answer?: { data?: string }[] };
      return (doh.Answer || [])
        .map((a) => {
          const parts = (a.data || "").trim().split(/\s+/);
          const priority = Number(parts[0]) || 10;
          const exchange = (parts[1] || "").replace(/\.$/, "");
          return { priority, exchange };
        })
        .filter((r) => Boolean(r.exchange))
        .sort((a, b) => a.priority - b.priority);
    }
  } catch {
    // ignore
  }
  return [];
}

async function resolveTxtWithFallback(name: string): Promise<string[]> {
  try {
    const rows = await withTimeout(resolveTxt(name), 2500, []);
    if (rows.length > 0) {
      return rows.map((chunks) => chunks.join(""));
    }
  } catch {
    // fallback to DoH
  }

  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=TXT`,
      { signal: AbortSignal.timeout(3000) }
    );
    if (res.ok) {
      const doh = (await res.json()) as { Answer?: { data?: string }[] };
      return (doh.Answer || [])
        .map((a) => (a.data || "").replace(/^"|"$/g, "").replace(/"\s+"/g, ""))
        .filter(Boolean);
    }
  } catch {
    // ignore
  }
  return [];
}

async function checkGravatarIdentity(email: string): Promise<boolean> {
  const hash = createHash("md5")
    .update(email.trim().toLowerCase())
    .digest("hex");
  try {
    const res = await fetch(`https://www.gravatar.com/avatar/${hash}?d=404`, {
      method: "HEAD",
      signal: AbortSignal.timeout(2500),
    });
    return res.status === 200;
  } catch {
    return false;
  }
}

async function checkSecurityTxt(domain: string): Promise<string | null> {
  try {
    const res = await fetch(`https://${domain}/.well-known/security.txt`, {
      signal: AbortSignal.timeout(2000),
    });
    if (!res.ok) return null;
    const text = await res.text();
    const escaped = domain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = text.match(
      new RegExp(`[a-zA-Z0-9._%+-]+@${escaped}`, "i")
    );
    return match ? match[0].toLowerCase() : null;
  } catch {
    return null;
  }
}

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

  const baseCandidates = generateEmailPatterns(founderName, cleanDomain);

  // Run all 5 live zero-key signals in parallel (< 3.5s)
  const [mxRecords, rootTxt, dmarcTxt, gravatarHits, securityTxtEmailFound] =
    await Promise.all([
      withTimeout(resolveMxWithFallback(cleanDomain), 3500, []),
      withTimeout(resolveTxtWithFallback(cleanDomain), 3500, []),
      withTimeout(resolveTxtWithFallback(`_dmarc.${cleanDomain}`), 3500, []),
      withTimeout(
        Promise.all(baseCandidates.map((c) => checkGravatarIdentity(c.email))),
        3000,
        baseCandidates.map(() => false)
      ),
      withTimeout(checkSecurityTxt(cleanDomain), 2500, null),
    ]);

  const mxValid = mxRecords.length > 0;
  const mailProvider = detectMailProvider(mxRecords);
  const spfPresent = rootTxt.some((t) => t.toLowerCase().includes("v=spf1"));

  const dmarcRecord = dmarcTxt.find((t) =>
    t.toLowerCase().includes("v=dmarc1")
  );
  let dmarcPolicy: string | null = null;
  if (dmarcRecord) {
    const pMatch = dmarcRecord.match(/\bp=(reject|quarantine|none)\b/i);
    dmarcPolicy = pMatch ? pMatch[1].toLowerCase() : "present";
  }

  const candidates: EmailPatternCandidate[] = baseCandidates.map((c, idx) => ({
    ...c,
    gravatarConfirmed: Boolean(gravatarHits[idx]),
  }));

  // Promote Gravatar-confirmed candidate to #1 recommendedEmail
  const gravatarHitCandidate = candidates.find((c) => c.gravatarConfirmed);
  const recommendedEmail =
    gravatarHitCandidate?.email ||
    candidates[0]?.email ||
    `founder@${cleanDomain}`;

  // Sort candidates so gravatarConfirmed appears first
  candidates.sort(
    (a, b) => Number(Boolean(b.gravatarConfirmed)) - Number(Boolean(a.gravatarConfirmed))
  );

  // Deliverability Confidence Score (0-100)
  const isEnterpriseProvider =
    mailProvider === "Google Workspace" ||
    mailProvider === "Microsoft 365" ||
    mailProvider === "Zoho Mail";

  let deliverabilityScore = 0;
  if (mxValid) deliverabilityScore += 40;
  if (isEnterpriseProvider) deliverabilityScore += 15;
  if (spfPresent) deliverabilityScore += 15;
  if (dmarcPolicy) deliverabilityScore += 10;
  if (gravatarHitCandidate) {
    deliverabilityScore += 20;
  } else if (candidates[0]?.confidence === "High") {
    deliverabilityScore += 10;
  }
  deliverabilityScore = Math.min(100, deliverabilityScore);

  const signals: VerificationSignal[] = [
    {
      name: "MX Records",
      status: mxValid ? "pass" : "warn",
      detail: mxValid
        ? `${mxRecords.length} MX (${mailProvider})`
        : "No MX records found",
    },
    {
      name: "SPF",
      status: spfPresent ? "pass" : "info",
      detail: spfPresent ? "v=spf1 configured" : "No SPF TXT",
    },
    {
      name: "DMARC",
      status: dmarcPolicy ? "pass" : "info",
      detail: dmarcPolicy ? `p=${dmarcPolicy}` : "No DMARC TXT",
    },
    {
      name: "Gravatar Identity",
      status: gravatarHitCandidate ? "pass" : "info",
      detail: gravatarHitCandidate
        ? `Confirmed (${gravatarHitCandidate.email})`
        : "Not Listed",
    },
    ...(securityTxtEmailFound
      ? [
          {
            name: "security.txt",
            status: "pass" as const,
            detail: securityTxtEmailFound,
          },
        ]
      : []),
  ];

  return {
    domain: cleanDomain,
    mxValid,
    mailProvider,
    recommendedEmail,
    mxRecords,
    spfPresent,
    dmarcPolicy,
    securityTxtEmailFound,
    deliverabilityScore,
    signals,
    candidates,
    costEstimateNote: COST_ESTIMATE_NOTE,
    costNote: "$0.00 live multi-signal check",
    disclaimer: VERIFY_DISCLAIMER,
  };
}
