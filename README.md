# FoundrMap — AI Cold Outreach for Indian Startups

**Live Production App:** https://foundrmap-proofr.vercel.app  
**GitHub Repository:** https://github.com/shaikmohammedyasin-create/foundrmap-proofr

FoundrMap is a zero-cost, open-source AI cold-emailing workspace built for students and early-career builders reaching out to startup founders in India. It works **100% end-to-end with zero paid API keys**, verifies domain MX records live at `$0.00`, enforces strict anti-hallucination fact grounding, and routes all test sends through an **Ethereal SMTP sandbox** so real founders are never emailed.

---

## Product Flow

| Route | Screen | Key Capabilities |
| :--- | :--- | :--- |
| **`/`** | **Landing Page** | Editorial overview, live product showcase window, interactive 5-step feature switcher, 6-tab use-case explorer, safety/cost comparison, FAQ accordion, and 1-click demo entry. |
| **`/onboarding`** | **1. Background** | Local PDF resume parsing (`unpdf`, 5 MB limit, `%PDF-` magic header check), paste-text mode, `?demo=1` auto-loader, and inline-editable **"What FoundrMap Read"** fact chips. |
| **`/discover`** | **2. Discover + Drawer** | Hybrid Matching Engine (TF-IDF cosine similarity + tech/domain/hiring overlap) ranking **40 verified Indian startups**, **Batch Verify Top 5 MX**, **Test Any Founder / Domain Live**, and the **Multi-Signal Email Discovery Waterfall** drawer. |
| **`/drafts`** | **3. Drafts & Safe Send** | **4-Touch Outreach Cadence** (`Initial`, `Day 3`, `Day 7`, `Day 14`), **Grounded Facts Used** strip, real-time **Spam-Guard Meter**, free **Custom Templates**, and **Ethereal Sandbox** test sending. |
| **`/pipeline`** | **4. Pipeline** | KPI summary cards, Table & Kanban board (`To Contact`, `Drafted`, `Test Sent`, `Replied`, `Coffee Chat`), follow-up dates, notes, Ethereal preview links, and CSV export. |

---

## Architecture

```mermaid
flowchart LR
    U[Student PDF / Profile] -->|unpdf + 3-Tier AI| BG[Structured UserBackground]
    BG -->|TF-IDF + Attribute Overlap| MATCH[Hybrid Matching Engine]
    DB[(40 Indian Startups JSON)] --> MATCH
    MATCH --> DISC[Discover Table + Profile Drawer]
    DISC -->|dns/promises + DoH| MX[Live DNS MX + Provider Fingerprint]
    DISC -->|Selected Founders| DRAFT[3-Touch Composer + Spam-Guard]
    DRAFT -->|12s Timeout Fallback| AI{Ollama -> Groq/HF -> Zero-Key Engine}
    DRAFT -->|Safe Sandbox SMTP| ETH[Ethereal Preview URL]
    ETH --> PIPE[Table / Kanban Pipeline + CSV]
```

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript strict mode, `serverExternalPackages: ["nodemailer", "unpdf"]`)
- **Styling & Typography:** Tailwind CSS v4, Lucide React icons, `Inter` + `Plus Jakarta Sans` (`next/font/google`)
- **PDF Parsing:** `unpdf` (local Node.js extraction, zero external API calls)
- **Matching Engine:** Custom TypeScript TF-IDF cosine similarity + structured attribute overlap (`src/lib/matching.ts`)
- **AI Layer:** 3-tier open-source fallback (`src/lib/ai/provider.ts`) with `12s` `AbortController` timeouts
- **Email Verification & Safe Sending:** Node.js `dns/promises` (`resolveMx`) + `dns.google` DoH fallback, `nodemailer` Ethereal SMTP sandbox
- **Validation & Persistence:** Zod request validation + typed `localStorage` persistence (`src/lib/storage.ts`)

---

## Zero-Key Quickstart

FoundrMap works **100% out of the box with zero API keys** configured:

```bash
git clone https://github.com/shaikmohammedyasin-create/foundrmap-proofr.git
cd foundrmap-proofr
npm install
npm run dev
```

Open `http://localhost:3000` and click **Try 1-Click Demo** (or go directly to `http://localhost:3000/onboarding?demo=1`).

---

## Optional Open-Source AI Setup (3-Tier Fallback)

FoundrMap automatically selects the strongest available tier in `src/lib/ai/provider.ts` and falls back seamlessly without throwing `500` errors if any upstream provider times out or rate-limits:

1. **Tier 1 — Local Ollama:** Set `OLLAMA_BASE_URL=http://localhost:11434` and `OLLAMA_MODEL=qwen2.5:7b` in `.env.local`.
2. **Tier 2 — Free Hosted Open-Source Inference:** Set `GROQ_API_KEY` (`qwen/qwen3.8-27b` / `openai/gpt-oss-20b`, or custom `GROQ_MODEL`) or `HF_API_TOKEN` (`Qwen/Qwen2.5-7B-Instruct`) in `.env.local`.
3. **Tier 3 — Zero-Key Grounded Mode:** Always active with zero environment variables; extracts resume facts and generates tailored 3-touch drafts strictly from verified overlap facts.

See [`.env.example`](.env.example) for all optional environment variables.

---

## Backend API Routes

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Reports active AI mode (`Ollama Local` / `Open-Source LLM` / `Zero-Key Grounded Mode`) and startup count (`40`). |
| `/api/parse-resume` | `POST` | Validates PDF (`<= 5 MB`, `%PDF-` header) or pasted text, cleans multi-column artifacts, and extracts structured `UserBackground`. |
| `/api/match` | `POST` | Runs the Hybrid Matching Engine with city, sector, stage, hiring, and sort filters. |
| `/api/verify-email` | `POST` | Runs the 5-signal live waterfall (Pattern Inference, DNS MX + Mail Provider, SPF/DMARC TXT audit, Gravatar MD5 identity probe, `/.well-known/security.txt`) and returns `deliverabilityScore` (`0–100`), `signals[]`, and `recommendedEmail` at `$0.00`. |
| `/api/generate-email` | `POST` | Generates grounded drafts for `initial`, `followup_day3`, `followup_day7`, and `followup_day14` touches with explicit `groundedFactsUsed[]`. |
| `/api/send-test-email` | `POST` | Sends via Ethereal SMTP sandbox (returns `previewUrl`) or optional `self_smtp` (blocks any startup domain in `indian_startups.json`). |

---

## Safety & Production Hardening

- **Zero Real Founder Emails:** Default Ethereal sandbox never delivers to real founders; `self_smtp` explicitly rejects any recipient matching a startup domain in `src/data/indian_startups.json`.
- **HTTP Security Headers:** Configured in `next.config.ts` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`).
- **No Committed Secrets:** `.gitignore` excludes `.env*` while keeping `!.env.example` tracked.

---

## 6-Layer Creative Founder Email Discovery Waterfall (`$0.00` Live)

1. **Pattern Inference:** Ranks `first@domain`, `first.last@domain`, `f.last@domain`, and `firstlast@domain` weighted for Indian startups.
2. **Live DNS MX + Provider Fingerprinting:** Resolves MX records (`dns/promises` + `dns.google` DoH fallback) and identifies `Google Workspace`, `Microsoft 365`, `Zoho Mail`, `Email Forwarding`, or `Custom Mail Server`.
3. **Live DNS SPF & DMARC Audit:** Resolves root `v=spf1` and `_dmarc.<domain>` policies (`p=reject` / `p=quarantine` / `p=none`).
4. **Gravatar MD5 Identity Probe:** Computes MD5 hashes of candidate emails and checks `HEAD https://www.gravatar.com/avatar/<md5>?d=404` to confirm real mailbox accounts without sending SMTP traffic, promoting hits to `#1 Recommended`.
5. **Domain Footprint (`/.well-known/security.txt`):** Scans public `security.txt` for `@<domain>` email formatting signals.
6. **Public GitHub Commit OSINT (`scripts/discover_github_emails.mjs`):** Queries GitHub's public `PushEvent` API (`--user <handle>`) for non-noreply commit author emails.

## Companion CLI Scripts

- **Reproducible Indian Startup Sourcing (`yc-oss/api`):**
  ```bash
  node scripts/fetch_yc_india.mjs
  ```
- **DNS MX & Open-Source SMTP Verification (`reacherhq/check-if-email-exists`):**
  ```bash
  node scripts/verify_emails_smtp.mjs sarvam.ai composio.dev zerodha.com
  ```
- **Public GitHub Commit Email Discovery (Zero-Key):**
  ```bash
  node scripts/discover_github_emails.mjs --user sohamganatra
  ```

---

## Project Structure

```text
src/
├── app/
│   ├── api/                # 6 Zod-validated Node.js API routes
│   ├── discover/           # Ranked founder table & profile drawer
│   ├── drafts/             # 3-touch composer, Spam-Guard & templates
│   ├── onboarding/         # Resume upload, 3 questions & fact chips
│   ├── pipeline/           # Table & Kanban outreach tracker + CSV export
│   ├── error.tsx           # Graceful error boundary
│   ├── not-found.tsx       # 404 fallback page
│   ├── layout.tsx          # Inter + Plus Jakarta Sans & ToastProvider
│   └── page.tsx            # Lindy-inspired editorial landing page
├── components/             # Modular UI components
├── data/
│   └── indian_startups.json # 40 verified Indian startups (verifiedAt: 2026-12-05)
├── lib/
│   ├── ai/provider.ts      # 3-tier open-source AI fallback engine
│   ├── email-patterns.ts   # Pattern inference + DNS MX & provider check
│   ├── matching.ts         # Hybrid TF-IDF + attribute overlap ranker
│   └── storage.ts          # Typed localStorage persistence & demo profile
└── types/index.ts          # Shared TypeScript interfaces
scripts/                    # yc-oss/api & SMTP verification CLI scripts
render.yaml                 # Render Blueprint for optional Node.js deploy
vercel.json                 # Vercel Next.js framework configuration
```

---

## Deployment

- **Vercel (Primary Live App):** Import this repo in Vercel (Node.js runtimes and `serverExternalPackages` are preconfigured). Optionally add `GROQ_API_KEY` in Vercel Environment Variables.
- **Render (Optional Blueprint):** Use [`render.yaml`](render.yaml) to deploy as a Render Node.js web service (`npm ci && npm run build`, `npm run start`, health check `/api/health`).
