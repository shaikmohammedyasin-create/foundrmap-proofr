# FoundrMap — Indian Startup Cold-Outreach Workspace

**Live Production App:** https://foundrmap-proofr.vercel.app  
**GitHub Repository:** https://github.com/shaikmohammedyasin-create/foundrmap-proofr

FoundrMap is a zero-cost, open-source AI cold-emailing workspace built for students and early-career builders reaching out to startup founders in India.

It models a clean, high-trust 5-screen workflow:
1. **Background (`/`)**: Local PDF resume parsing (`unpdf`), quick context, and an inline-editable **"What FoundrMap Read"** fact preview (plus 1-click Sample Student Profile).
2. **Discover (`/discover`)**: Hybrid Matching Engine (TF-IDF cosine similarity + structured tech/domain/hiring overlap) ranking 40 real Indian startups with explainable **"Why You Match"** tags.
3. **Profile Drawer**: Visual score breakdown, recent verifiable public hook, inferred email patterns, and live **$0 DNS MX verification** via Node.js `dns/promises`.
4. **Drafts (`/drafts`)**: Anti-hallucination email composer showing the exact **Grounded Facts Used**, tone selector, and **Safe Test Mode** via Nodemailer + **Ethereal Email** sandbox (returning a clickable preview URL — never emails real founders).
5. **Pipeline (`/pipeline`)**: Table + Kanban board with follow-up dates, notes, Ethereal preview links, and CSV export.

## Architecture

```mermaid
flowchart LR
    U[Student Resume / Profile] -->|unpdf + 3-Tier AI| BG[Structured UserBackground]
    BG -->|TF-IDF + Attribute Overlap| MATCH[Hybrid Matching Engine]
    DB[(40 Indian Startups JSON)] --> MATCH
    MATCH --> DISC[Discover Ranked Table + Drawer]
    DISC -->|dns/promises resolveMx| MX[Live DNS MX Check]
    DISC -->|Selected Founders| DRAFT[Grounded Email Composer]
    DRAFT -->|3-Tier Fallback| AI{Ollama -> Groq/HF -> Zero-Key Engine}
    DRAFT -->|Safe Sandbox SMTP| ETH[Ethereal Preview URL]
    ETH --> PIPE[Outreach Pipeline + CSV]
```

## Zero-Key Quickstart

FoundrMap works **100% end-to-end with zero API keys** configured:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and click **Load Sample Student Profile (1-Click Demo)** or upload your own PDF resume.

## Optional Open-Source AI Setup (3-Tier Fallback)

FoundrMap automatically selects the strongest available tier in `src/lib/ai/provider.ts`:
1. **Tier 1 — Local Ollama**: Set `OLLAMA_BASE_URL=http://localhost:11434` and `OLLAMA_MODEL=qwen2.5:7b` in `.env.local`.
2. **Tier 2 — Free Hosted Open-Source LLM**: Set `GROQ_API_KEY` (`llama-3.3-70b-versatile`) or `HF_API_TOKEN` (`Qwen/Qwen2.5-7B-Instruct`) in `.env.local`.
3. **Tier 3 — Zero-Key Grounded Mode**: Always active with zero env vars; extracts resume facts and generates tailored emails strictly from verified overlap facts.

See `.env.example` for all optional variables.

## Companion CLI Scripts

- **Reproducible Startup Sourcing (`yc-oss/api`)**:
  ```bash
  node scripts/fetch_yc_india.mjs
  ```
- **DNS MX & Open-Source SMTP Verification Guide (`reacherhq/check-if-email-exists`)**:
  ```bash
  node scripts/verify_emails_smtp.mjs sarvam.ai composio.dev zerodha.com
  ```

## V2 Features ("Beyond Mapped")

- **Mail-Provider Fingerprinting & Batch MX Check**: Live DNS MX lookup detects `Google Workspace`, `Microsoft 365`, `Zoho Mail`, `Email Forwarding`, or `Custom Mail Server` at `$0.00` cost, with a 1-click **Batch Verify Top 5 MX** button on `/discover`.
- **3-Touch Follow-Up Sequence Generator**: Generate, edit, and safe-test-send `1. Initial Cold Email`, `2. Day 3 Follow-Up`, and `3. Day 7 Final Note` per founder inside `/drafts`.
- **Live Outreach Quality & Spam-Guard Meter**: Instant client-side scoring for word count, subject length (`<= 60` chars), grounded personalization, and cliche/spam phrase detection.
- **Custom Reusable Templates (Free)**: Built-in starter templates + custom variable templates (`{{founder_first_name}}`, `{{company}}`, `{{shared_hook}}`, `{{user_name}}`, `{{user_highlight}}`).
- **Architecture & Safety Modal**: Quick-info modal in the navbar summarizing the active AI tier, 40 verified startups (`verifiedAt: 2026-12-05`), and Ethereal sandbox guarantee.

## Deploy to Vercel (Free Tier / 1-Click)

1. Push this repository to GitHub (`.env*` is gitignored; only `.env.example` is tracked).
2. Import the project in Vercel (`serverExternalPackages: ["nodemailer", "unpdf"]` and Node.js runtimes are preconfigured) — no database, Redis, or paid API keys required.
3. Optionally add `GROQ_API_KEY` in Vercel Environment Variables for live open-source LLM inference (with automatic fallback to Zero-Key Grounded Mode).
