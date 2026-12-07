import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  DollarSign,
  ShieldCheck,
} from "lucide-react";

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 py-4">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#A16B12]">
          Architecture, Unit Economics &amp; Anti-Hallucination
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
          FoundrMap Methodology &amp; Cost Math
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          How FoundrMap delivers Mapped-grade founder discovery, live multi-signal
          verification, and grounded 4-touch outreach at $0.00 in live mode (and
          ~$1.50–$4.50 per 1,000 founders at production scale).
        </p>
      </div>

      {/* 1. Cost-Per-1,000 Math */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <DollarSign className="h-5 w-5 text-[#A16B12]" />
          1. Cost-Per-1,000 Founders Economics
        </h2>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Layer</th>
                <th className="px-4 py-3">FoundrMap Implementation</th>
                <th className="px-4 py-3">Cost / 1,000</th>
                <th className="px-4 py-3">Paid SaaS Equivalent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  Startup Sourcing
                </td>
                <td className="px-4 py-3">
                  200 Indian startups (40 curated + 160 active from{" "}
                  <code className="font-mono">yc-oss/api</code>)
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                  $0.00
                </td>
                <td className="px-4 py-3 text-slate-500">~$40–$99 / mo</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  PDF Resume Parsing
                </td>
                <td className="px-4 py-3">
                  Local Node.js <code className="font-mono">unpdf</code> +
                  deterministic regex extractor
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                  $0.00
                </td>
                <td className="px-4 py-3 text-slate-500">~$5–$15 / 1k</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  Matching &amp; Ranking
                </td>
                <td className="px-4 py-3">
                  In-memory TF-IDF cosine + structured attribute overlap
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                  $0.00
                </td>
                <td className="px-4 py-3 text-slate-500">Vector DB ($25+/mo)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  Email Discovery Waterfall
                </td>
                <td className="px-4 py-3">
                  DNS MX + Provider + SPF/DMARC + Gravatar MD5 +{" "}
                  <code className="font-mono">security.txt</code> (or
                  self-hosted Reacher SMTP)
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                  $0.00 live / ~$1.50–$4.50 scale
                </td>
                <td className="px-4 py-3 text-slate-500">~$35–$100+ / 1k</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  4-Touch AI Drafting
                </td>
                <td className="px-4 py-3">
                  Ollama Local → Groq Open-Source LLM → Zero-Key Grounded Mode
                </td>
                <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                  $0.00
                </td>
                <td className="px-4 py-3 text-slate-500">$49.99 / mo</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. 6-Layer Creative Email Discovery Waterfall */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Database className="h-5 w-5 text-[#A16B12]" />
          2. 6-Layer Creative Founder Email Discovery Waterfall
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              title: "1. Pattern Inference",
              desc: "Ranks first@domain, first.last@domain, f.last@domain, and firstlast@domain weighted for Indian Seed–Series B startups.",
            },
            {
              title: "2. Live DNS MX + Provider Fingerprinting",
              desc: "Resolves MX via Node dns/promises + dns.google DoH fallback; identifies Google Workspace, Microsoft 365, and Zoho Mail.",
            },
            {
              title: "3. Live SPF & DMARC Audit",
              desc: "Inspects v=spf1 and _dmarc.<domain> TXT policies (reject/quarantine/none) to score domain deliverability.",
            },
            {
              title: "4. Gravatar MD5 Identity Probe",
              desc: "Hashes lowercased candidate emails with MD5 and checks HEAD gravatar.com/avatar/<md5>?d=404 to confirm real accounts with zero SMTP traffic.",
            },
            {
              title: "5. /.well-known/security.txt Footprint",
              desc: "Scans public security.txt for @<domain> email conventions.",
            },
            {
              title: "6. Public GitHub Commit OSINT CLI",
              desc: "scripts/discover_github_emails.mjs queries public GitHub PushEvents for non-noreply commit author emails.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs"
            >
              <p className="font-semibold text-slate-900">{item.title}</p>
              <p className="mt-1 leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Anti-Hallucination & Safety */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Cpu className="h-4 w-4 text-[#A16B12]" />
            Anti-Hallucination Grounding
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                Prompts strictly forbid inventing metrics, alumni ties, or prior
                meetings.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                Every draft returns explicit{" "}
                <code className="font-mono">groundedFactsUsed[]</code> shown
                above the editor.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                Real-time Spam-Guard flags generic cliches and verifies founder +
                company + skill grounding.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-950">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Zero-Risk Outreach Safety
          </h3>
          <ul className="mt-3 space-y-2 text-xs text-emerald-900">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                All test sends route through Nodemailer&apos;s Ethereal SMTP
                sandbox with clickable preview URLs.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                <code className="font-mono">self_smtp</code> mode hard-blocks
                any domain in <code className="font-mono">indian_startups.json</code>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span>
                Zero API keys required; <code className="font-mono">12s</code>{" "}
                AbortController timeouts fall back cleanly.
              </span>
            </li>
          </ul>
        </div>
      </section>

      <div className="flex justify-end">
        <Link
          href="/discover"
          className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1F2937]"
        >
          Explore 200 Indian Startups
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
