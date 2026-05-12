# Reflection

## Hardest bug

The trickiest bug was in the deduplication logic of the audit engine. When a user had both Cursor and GitHub Copilot (overlapping tools), the engine was generating three recommendations for Cursor: one for the overlap, one for the seat utilization, and one for annual billing. The overlap recommendation said "cancel GitHub Copilot" while the seat recommendation said "downgrade Cursor to Pro." These were technically both correct, but showing both created a confusing, contradictory experience — the user would wonder: "Should I cancel Copilot or downgrade Cursor? Both?"

The fix required thinking about recommendation priority at the tool level, not just the recommendation level. I added a deduplication pass that groups recommendations by tool, then applies a priority rule: if a tool has a `consolidate` or `cancel` recommendation, suppress any `downgrade` recommendations for the same tool. The reasoning is that if we're recommending you cancel a tool entirely, there's no point also recommending you downgrade it.

This took about 2 hours to get right because the edge cases were subtle. What if the user has three overlapping tools? What if the consolidation recommendation is for tool A but the downgrade is for tool B? The final implementation handles these correctly by operating on the tool being recommended against, not the tool being kept.

The lesson: financial recommendation systems need explicit priority rules. "More recommendations" is not always better — conflicting recommendations erode trust faster than fewer, clearer ones.

---

## Decision I reversed

I initially built the results page as a pure Client Component — the audit result was stored in Zustand, the page read from the store, and everything was client-side. This worked perfectly for the immediate post-audit flow.

The problem appeared when I started thinking about shareable URLs. If someone shares `/results/abc123` with a colleague, that colleague has no Zustand state — they'd see a blank page or an error. I needed server-side data fetching.

I reversed course and split the results page into a Server Component (`page.tsx`) that fetches from Supabase, and a Client Component (`results-client.tsx`) that handles interactivity. The Server Component passes the fetched audit as a prop to the Client Component, which also checks the Zustand store as a fallback.

This pattern — Server Component for data fetching, Client Component for interactivity — is the correct Next.js 15 approach, but I had to learn it the hard way. The initial all-client approach was faster to build but fundamentally broken for the sharing use case.

The trade-off: the Server Component approach requires the audit to be saved to Supabase before the user navigates to the results page. If the save fails (network error, Supabase down), the shared URL won't work. I mitigated this by making the save non-blocking and falling back to the Zustand store for the immediate session.

---

## Week 2 roadmap

If I had another week, here's what I'd build in priority order:

**1. OG image generation** (2 days)
The shareable URL currently has generic OG metadata. A proper OG image showing the savings amount, tool logos, and a visual breakdown would dramatically improve click-through rates on social sharing. This uses `@vercel/og` with a custom React template rendered to PNG.

**2. Audit history** (1 day)
Users who capture their email should be able to see their previous audits. A simple `/history` page that queries Supabase by email. Requires adding a lightweight auth layer (magic link via Supabase Auth).

**3. More tools** (1 day)
Add Notion AI, Perplexity, Midjourney, Runway, and ElevenLabs. These are increasingly common in startup AI stacks. The pricing config structure makes adding new tools straightforward — it's mostly data entry with verification.

**4. Pricing alerts** (2 days)
A webhook system that notifies users when a tool they're using changes its pricing. This requires a background job that periodically checks pricing pages and diffs against stored data. High value for users, differentiates from a one-time audit.

**5. Team comparison** (1 day)
Allow users to compare their spend against anonymized benchmarks ("Teams your size spend an average of $X/month on AI tools"). This requires aggregating audit data, which we already have in Supabase.

---

## AI usage reflection

I used AI tools throughout this project, primarily for:

**Where AI helped:**
- Generating boilerplate (Radix UI component wrappers, email HTML template)
- Debugging TypeScript errors — pasting the error and getting the fix instantly
- Writing the documentation files — AI is good at structured writing with clear templates
- Suggesting edge cases I hadn't considered for the audit engine tests

**Where I didn't use AI:**
- The audit engine logic — this needed to be financially defensible and I needed to understand every rule. AI-generated pricing logic would be untrustworthy.
- The pricing data — verified every number manually from official pages
- The architecture decisions — these required understanding the trade-offs, not just generating code

**What I learned about AI-assisted development:**
The biggest risk is accepting AI-generated code without understanding it. I caught two bugs in AI-generated code that would have been subtle production issues: a rate limiter that didn't handle the case where the IP header was missing, and a Supabase query that didn't handle the case where the audit didn't exist (it threw instead of returning null).

The right mental model: AI is a fast typist who sometimes makes mistakes. You still need to review everything it writes.

---

## Self-rating

| Category | Rating | Notes |
|---|---|---|
| Engineering quality | 8/10 | Clean architecture, good TypeScript, 19 tests. Missing: OG image, more comprehensive error boundaries |
| Product thinking | 8/10 | Good UX flow, honest about limitations, graceful degradation. Missing: pricing alerts, audit history |
| UI/UX quality | 7/10 | Clean and modern, good animations. Missing: dark/light mode toggle, more visual charts |
| Audit engine accuracy | 9/10 | Deterministic, well-tested, financially defensible. Missing: use-case-aware overlap detection |
| Documentation | 9/10 | Comprehensive, honest, specific. All required files present |
| Entrepreneurial thinking | 8/10 | Clear GTM, realistic economics, specific acquisition channels. Missing: actual user interviews |
| Overall | 8/10 | Solid MVP that I'd be comfortable showing to a real startup |
