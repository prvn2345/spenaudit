# SpendAudit — AI Spend Audit Platform

> Find out exactly where your team is overpaying for AI tools — and what to do about it.

**Live demo:** [https://spendaudit.ai](https://spendaudit.ai) *(deploy URL placeholder)*

![SpendAudit Hero](./public/screenshots/hero.png)
*Screenshot placeholder — add after deployment*

---

## What it does

SpendAudit analyzes your team's AI tool subscriptions (Cursor, GitHub Copilot, Claude, ChatGPT, Gemini, and more) and produces a detailed audit showing:

- **Exact dollar savings** from downgrades, consolidations, and plan switches
- **Per-tool recommendations** with plain-English reasoning
- **Credex credit opportunities** that could offset API costs
- **Shareable audit URLs** with Open Graph support for team sharing

The audit engine is fully deterministic — no AI is used for pricing logic. Every recommendation is based on verified pricing data from official vendor pages.

---

## Quick start

```bash
# Clone the repo
git clone https://github.com/credexai/spendaudit.git
cd spendaudit

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Supabase and API keys

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Yes | Your app's public URL |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (server-only) |
| `ANTHROPIC_API_KEY` | No | For AI-generated summaries (falls back gracefully) |
| `RESEND_API_KEY` | No | For transactional emails (skipped if absent) |

---

## Database setup

Run this SQL in your Supabase SQL editor:

```sql
-- Audits table
CREATE TABLE audits (
  id TEXT PRIMARY KEY,
  audit_data JSONB NOT NULL,
  email TEXT,
  company_name TEXT,
  role TEXT,
  team_size INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  is_public BOOLEAN DEFAULT TRUE
);

-- Leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  company_name TEXT,
  role TEXT,
  audit_id TEXT REFERENCES audits(id),
  monthly_savings NUMERIC,
  source TEXT DEFAULT 'audit_results',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_audits_created_at ON audits(created_at DESC);
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_audit_id ON leads(audit_id);

-- RLS policies
ALTER TABLE audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Public can read public audits
CREATE POLICY "Public audits are readable" ON audits
  FOR SELECT USING (is_public = TRUE);

-- Service role can do everything
CREATE POLICY "Service role full access audits" ON audits
  USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access leads" ON leads
  USING (auth.role() = 'service_role');
```

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard or:
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add ANTHROPIC_API_KEY
vercel env add RESEND_API_KEY
vercel env add NEXT_PUBLIC_APP_URL
```

---

## Architecture overview

```
Next.js 15 (App Router)
├── app/                    # Pages and API routes
│   ├── page.tsx            # Landing page
│   ├── audit/page.tsx      # Audit form
│   ├── results/[id]/       # Results dashboard
│   └── api/
│       ├── audit/save/     # Save audit to Supabase
│       ├── audit/summary/  # AI summary via Anthropic
│       └── leads/capture/  # Lead capture + Resend email
├── components/
│   ├── ui/                 # Primitive UI components
│   ├── audit/              # Audit-specific components
│   ├── landing/            # Landing page sections
│   └── layout/             # Navbar, footer
├── lib/
│   ├── audit-engine.ts     # Core audit logic (deterministic)
│   ├── supabase.ts         # Database client
│   └── utils.ts            # Shared utilities
├── config/
│   └── pricing.ts          # Verified pricing data
├── store/
│   └── audit-store.ts      # Zustand state (persisted)
└── types/
    └── audit.ts            # TypeScript interfaces
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full system diagram.

---

## Key decisions and trade-offs

**Rules-based audit engine, not AI:** AI models hallucinate prices. A deterministic engine with verified data is more reliable for financial recommendations. We use AI only for the summary text.

**Zustand + localStorage persistence:** Form data survives page reloads without requiring an account. This reduces friction significantly — users can start an audit, close the tab, and return later.

**Graceful degradation:** The app works without Supabase, Anthropic, or Resend configured. Audits run locally, summaries fall back to templates, emails are skipped. This makes local development frictionless.

**No auth required:** Requiring an account before showing results is a conversion killer. We capture email after showing value.

---

## Scripts

```bash
npm run dev          # Development server
npm run build        # Production build
npm run test         # Run tests (Vitest)
npm run typecheck    # TypeScript check
npm run lint         # ESLint
```

---

## Tech stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animation:** Framer Motion
- **State:** Zustand (with localStorage persistence)
- **Database:** Supabase (PostgreSQL)
- **Email:** Resend
- **AI:** Anthropic Claude (summaries only)
- **Validation:** Zod + React Hook Form
- **Testing:** Vitest
- **CI/CD:** GitHub Actions → Vercel

---

## Contributing

This is an open-source project by [Credex](https://credex.ai). PRs welcome.

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit with conventional commits: `git commit -m "feat: add X"`
4. Push and open a PR

---

*Built by Credex · [credex.ai](https://credex.ai)*
