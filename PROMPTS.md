# Prompts

This file documents all AI prompts used in SpendAudit.

---

## Audit Summary Prompt

**Used in:** `app/api/audit/summary/route.ts`  
**Model:** Claude 3.5 Haiku (`claude-3-5-haiku-20241022`)  
**Max tokens:** 200  
**Purpose:** Generate a personalized ~100-word audit summary for the results page

### System context (prepended to user message)

```
You are a financial advisor for engineering teams. Analyze this AI tool spend audit and write a concise, personalized 80-100 word summary.

Be specific about the dollar amounts and tools. Use plain language — no jargon. Sound like a knowledgeable colleague, not a consultant.

Focus on:
1. The biggest savings opportunity (be specific)
2. One actionable next step
3. An honest assessment of their current spend

Do NOT use bullet points. Write in flowing prose. Do NOT start with "I" or "Your audit shows".
```

### User message template

```
Team size: {teamSize} people
Primary use case: {useCase}
Tools: {toolSummary}
Total monthly spend: ${totalMonthlyCost}
Total monthly savings found: ${totalMonthlySavings}
Annual savings: ${totalAnnualSavings}
Savings percentage: {savingsPercentage}%
Top recommendations: {recSummary}
Number of recommendations: {recommendationCount}
```

### Example output

> At $340/month for a 4-person team, the biggest opportunity is consolidating Cursor and GitHub Copilot — you're paying twice for essentially the same coding assistance. Keeping Cursor Pro at $80/month and canceling Copilot saves $40/month immediately. The Claude Team plan is also oversized for your team size; dropping to individual Pro plans saves another $20/month. Total: $60/month, $720/year, with no change to your actual workflow.

### Fallback behavior

If the Anthropic API is unavailable, rate-limited, or returns an error, the system falls back to a template-generated summary using `generateFallbackSummary()` in `lib/audit-engine.ts`. The fallback is clearly marked as non-AI-generated in the UI.

---

## Prompt design decisions

**Why Claude 3.5 Haiku?**
Haiku is fast (typically <1 second) and cheap ($0.80/MTok input). For a ~200-token summary, the cost is ~$0.00016 per audit. At 10,000 audits/day, that's $1.60/day. The quality is sufficient for this use case — we don't need Sonnet or Opus for a short summary.

**Why 200 max tokens?**
We want ~100 words. At ~1.3 tokens/word, 200 tokens gives us room for the full summary plus some buffer. Capping at 200 prevents runaway responses.

**Why "Do NOT start with 'I' or 'Your audit shows'"?**
These are the two most common AI-generated openers and they immediately signal "this was written by AI." The constraint forces more natural, varied openings.

**Why no bullet points?**
The summary appears in a card next to structured recommendation cards. Bullet points would create visual redundancy. Prose reads better in this context.

---

## Future prompts (planned)

### Pricing change alert (v2)
When a tool's pricing changes, generate a personalized alert for affected users.

```
A tool you're using has changed its pricing. Write a 2-sentence alert explaining the change and its impact on the user's monthly spend.
```

### Audit comparison (v2)
When a user runs a second audit, compare it to their previous one.

```
Compare these two AI spend audits from the same team. Highlight what changed, what improved, and what still needs attention.
```
