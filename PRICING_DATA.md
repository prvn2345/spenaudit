# Pricing Data

All prices are in USD. Verified from official pricing pages only.

---

## Cursor

- **Free (Hobby):** $0/user/month — 2,000 completions/month, 50 slow premium requests
- **Pro:** $20/user/month ($16/user/month billed annually) — Unlimited completions, 500 fast premium requests/month
- **Business:** $40/user/month — Everything in Pro + SSO, centralized billing, admin dashboard

**Source:** https://cursor.com/pricing  
**Verified:** 2025-05-01

---

## GitHub Copilot

- **Free:** $0/user/month — 2,000 completions/month, 50 chat messages/month
- **Individual:** $10/user/month ($8.33/user/month billed annually) — Unlimited completions, unlimited chat
- **Business:** $19/user/month — Everything in Individual + organization policy management, audit logs, IP indemnity
- **Enterprise:** $39/user/month — Everything in Business + personalized chat with codebase, fine-tuned models

**Source:** https://github.com/features/copilot#pricing  
**Verified:** 2025-05-01

---

## Claude (Anthropic)

- **Free:** $0/user/month — Limited messages, Claude 3.5 Haiku access
- **Pro:** $20/user/month — 5x more usage than Free, Claude 3.5 Sonnet & Opus access, Projects
- **Team:** $30/user/month (minimum 5 seats) — Everything in Pro + higher usage limits, admin console
- **Enterprise:** $60/user/month (minimum 10 seats) — Custom usage limits, SSO/SAML, audit logs

**Source:** https://www.anthropic.com/pricing  
**Verified:** 2025-05-01

---

## ChatGPT (OpenAI)

- **Free:** $0/user/month — GPT-4o mini access, limited GPT-4o messages
- **Plus:** $20/user/month — GPT-4o access, DALL-E, custom GPTs
- **Team:** $30/user/month (minimum 2 seats) — Everything in Plus + higher limits, admin console, data excluded from training
- **Enterprise:** $60/user/month (minimum 10 seats) — Unlimited GPT-4o, SSO, advanced security

**Source:** https://openai.com/chatgpt/pricing  
**Verified:** 2025-05-01

---

## Anthropic API

- **Pay-as-you-go:**
  - Claude 3.5 Haiku: $0.80/MTok input, $4/MTok output
  - Claude 3.5 Sonnet: $3/MTok input, $15/MTok output
  - Claude 3 Opus: $15/MTok input, $75/MTok output
  - Prompt caching: 90% discount on cached tokens
- **Committed Use:** Volume discounts available, dedicated capacity

**Source:** https://www.anthropic.com/pricing#anthropic-api  
**Verified:** 2025-05-01

---

## OpenAI API

- **Pay-as-you-go:**
  - GPT-4o mini: $0.15/MTok input, $0.60/MTok output
  - GPT-4o: $2.50/MTok input, $10/MTok output
  - o1: $15/MTok input, $60/MTok output
  - Batch API: 50% discount on all models
- **Usage Tiers:** Higher rate limits at higher cumulative spend

**Source:** https://openai.com/api/pricing  
**Verified:** 2025-05-01

---

## Google Gemini

- **Free:** $0/user/month — Gemini 1.5 Flash access, limited Gemini 1.5 Pro
- **Advanced (Google One AI Premium):** $19.99/user/month — Gemini 1.5 Pro Ultra, 2TB Google One storage, Gemini in Workspace apps
- **Workspace Business:** $30/user/month — Gemini for Workspace, NotebookLM Plus, enterprise security

**Source:** https://gemini.google.com/advanced  
**Verified:** 2025-05-01

---

## Windsurf (Codeium)

- **Free:** $0/user/month — 5 Flow actions/day, unlimited autocomplete
- **Pro:** $15/user/month — Unlimited Flow actions, priority model access
- **Teams:** $35/user/month (minimum 5 seats) — Everything in Pro + team management, SSO

**Source:** https://codeium.com/windsurf/pricing  
**Verified:** 2025-05-01

---

## v0 (Vercel)

- **Free:** $0/user/month — 200 credits/month
- **Premium:** $20/user/month — 5,000 credits/month, priority generation
- **Team:** $30/user/month (minimum 2 seats) — Shared credits, team workspace, admin controls

**Source:** https://v0.dev/pricing  
**Verified:** 2025-05-01

---

## Verification process

1. Visit the official pricing page for each tool
2. Record the price, plan name, and features
3. Note the URL and date verified
4. Cross-reference with the tool's billing page if available
5. Update `config/pricing.ts` with the verified data

Prices are re-verified monthly. If you notice a discrepancy, please open an issue with the correct price and source URL.

---

## Notes on API pricing

API pricing (Anthropic API, OpenAI API) is per-token, not per-seat. The `monthlySpend` field for API tools represents the user's actual monthly invoice, not a calculated amount. The audit engine uses this actual spend to identify optimization opportunities (model routing, caching, batch API).

## Credex credit programs

Credex has partnerships with the following providers for startup credits:

| Tool | Credit Amount | Eligibility |
|---|---|---|
| OpenAI API | Up to $1,000 | Early-stage startups |
| Anthropic API | Up to $500 | Early-stage startups |
| Cursor | Up to $200 | Engineering teams |
| GitHub Copilot | Up to $150 | Engineering teams |

Credit amounts and eligibility criteria are subject to change. See https://credex.ai/credits for current programs.
