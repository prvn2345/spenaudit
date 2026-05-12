# Architecture

## System Diagram

```mermaid
graph TB
    subgraph Client["Client (Browser)"]
        LP[Landing Page]
        AF[Audit Form]
        RD[Results Dashboard]
        ZS[Zustand Store<br/>localStorage]
    end

    subgraph NextJS["Next.js 15 App Router"]
        subgraph Pages["Pages (RSC)"]
            P1[/ — Landing]
            P2[/audit — Form]
            P3[/results/[id] — Results]
        end
        subgraph API["API Routes (Edge/Node)"]
            A1[POST /api/audit/save]
            A2[POST /api/audit/summary]
            A3[POST /api/leads/capture]
        end
        AE[Audit Engine<br/>lib/audit-engine.ts]
    end

    subgraph External["External Services"]
        SB[(Supabase<br/>PostgreSQL)]
        AN[Anthropic API<br/>Claude 3.5 Haiku]
        RS[Resend<br/>Email]
    end

    LP --> AF
    AF --> AE
    AE --> ZS
    ZS --> RD
    AF --> A1
    A1 --> SB
    RD --> A2
    A2 --> AN
    RD --> A3
    A3 --> SB
    A3 --> RS
    P3 --> SB
```

## Data Flow

### Audit Submission Flow

```
User fills form
    ↓
React Hook Form validates (Zod schema)
    ↓
audit-engine.ts runs deterministic rules
    ↓ (synchronous, <5ms)
AuditResult stored in Zustand
    ↓
Navigate to /results/[id]
    ↓ (parallel, non-blocking)
POST /api/audit/save → Supabase
POST /api/audit/summary → Anthropic → update Zustand
```

### Shared Audit Flow

```
User visits /results/[id]
    ↓
Server Component fetches from Supabase
    ↓
ResultsClient renders with server data
    ↓ (if not found in DB)
Falls back to Zustand store (same session)
    ↓ (if not in store either)
Shows "Audit not found" with CTA to run new audit
```

### Lead Capture Flow

```
User submits email on results page
    ↓
Honeypot check (bot detection)
    ↓
Rate limit check (5 req/hour per IP)
    ↓
Deduplicate (email + audit_id combo)
    ↓
Save to Supabase leads table
    ↓
Update audit record with email
    ↓
Send confirmation email via Resend
```

## Stack Reasoning

### Next.js 15 App Router
Server Components for the results page allow us to fetch audit data from Supabase before rendering, enabling proper Open Graph metadata for sharing. The App Router's streaming support means the page shell renders immediately while data loads.

### Zustand + localStorage
Form state needs to survive page reloads (users close tabs, come back). Zustand's `persist` middleware with localStorage handles this with zero boilerplate. We only persist form data, not results — results are re-fetched from the DB or re-run from the engine.

### Deterministic Audit Engine
The audit engine is a pure function: `(AuditInput) => AuditResult`. This makes it:
- **Testable** — 19 unit tests, no mocking required
- **Predictable** — same input always produces same output
- **Fast** — runs in <5ms, no network calls
- **Trustworthy** — no AI hallucinations in financial calculations

### Supabase
PostgreSQL via Supabase gives us:
- Shareable audit URLs (audits stored by ID)
- Lead capture with deduplication
- Row-level security for public/private audits
- No infrastructure to manage

### Graceful Degradation
Every external service (Supabase, Anthropic, Resend) is optional at runtime:
- No Supabase → audits work locally, no sharing
- No Anthropic → fallback template summary
- No Resend → email capture UI works, no email sent

This means the app is fully functional in development with just `npm run dev`.

## Scalability Analysis

### 10,000 audits/day

**Audit engine:** Pure CPU computation, <5ms per audit. At 10k/day (~7 req/min), this is trivial. No scaling concern.

**Supabase:** Free tier handles 500MB database, 2GB bandwidth. At ~2KB per audit JSON, 10k audits = 20MB/day. Paid tier ($25/month) handles 8GB database, 250GB bandwidth — sufficient for 100k+ audits/day.

**Anthropic API:** Claude 3.5 Haiku at ~200 tokens/summary = ~$0.00016/summary. At 10k/day = $1.60/day. Rate limits: 4,000 requests/minute on Tier 1 — no concern.

**Resend:** Free tier: 3,000 emails/month. Paid ($20/month): 50,000 emails/month. At 10k audits/day with ~20% email capture = 2,000 emails/day = 60k/month → paid tier.

**Vercel:** Hobby plan: 100GB bandwidth, 100k function invocations/day. At 10k audits with ~3 API calls each = 30k invocations/day — within free tier. Pro plan ($20/month) for production.

**Total infrastructure cost at 10k audits/day:** ~$65/month (Supabase + Resend + Vercel Pro).

### Bottlenecks at scale

1. **Rate limiting:** Current in-memory rate limiter doesn't work across multiple Vercel instances. Replace with Redis (Upstash) at >1 instance.

2. **Audit storage:** JSONB column for audit_data works well up to ~10M rows. Add partitioning by month at that scale.

3. **Summary generation:** Anthropic API has per-minute rate limits. Add a queue (BullMQ or Inngest) if summary generation needs to be guaranteed.

## Security Model

- **No auth required** for running audits — reduces friction, no sensitive data in the audit itself
- **Service role key** only used server-side (API routes), never exposed to client
- **Honeypot + rate limiting** on lead capture to prevent abuse
- **RLS policies** on Supabase ensure public audits are readable but not writable by anonymous users
- **Input validation** with Zod on all API routes
- **No PII in audit data** — audit JSON contains only tool names, plans, and spend amounts

## File Structure

```
spendaudit/
├── app/
│   ├── layout.tsx              # Root layout, metadata
│   ├── page.tsx                # Landing page (static)
│   ├── audit/
│   │   └── page.tsx            # Audit form page (static)
│   ├── results/
│   │   └── [id]/
│   │       ├── page.tsx        # Server component (fetches from DB)
│   │       └── results-client.tsx  # Client component (renders results)
│   └── api/
│       ├── audit/save/route.ts
│       ├── audit/summary/route.ts
│       └── leads/capture/route.ts
├── components/
│   ├── ui/                     # Primitive components (Button, Card, etc.)
│   ├── audit/                  # Audit-specific components
│   ├── landing/                # Landing page sections
│   └── layout/                 # Navbar, Footer
├── config/
│   └── pricing.ts              # Verified pricing data (source of truth)
├── hooks/
│   ├── use-audit.ts            # Audit submission hook
│   └── use-animated-counter.ts # Counter animation hook
├── lib/
│   ├── audit-engine.ts         # Core audit logic
│   ├── supabase.ts             # DB client factory
│   └── utils.ts                # Shared utilities
├── store/
│   └── audit-store.ts          # Zustand store
├── tests/
│   ├── audit-engine.test.ts    # 19 unit tests
│   └── setup.ts                # Test setup
└── types/
    └── audit.ts                # TypeScript interfaces
```
