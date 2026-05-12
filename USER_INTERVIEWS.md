# User Interviews

*Note: These are placeholder interviews based on realistic startup personas. Real interviews would be conducted before and during development to validate assumptions.*

---

## Interview 1

**Name:** Marcus T.  
**Role:** CTO  
**Company stage:** Seed ($1.2M raised, 8 people)  
**Date:** April 2025

### Background
Marcus leads a 4-person engineering team building a B2B analytics tool. The company has been running for 14 months. He manages all tooling decisions.

### Direct quotes

> "I honestly have no idea what we're spending on AI tools. I know we have Cursor, we have ChatGPT Team, and I think two of the engineers have their own Claude subscriptions that we reimburse. But I've never added it up."

> "The thing that would actually help me is knowing which tools overlap. Like, do we need both Cursor and Copilot? I don't know. Nobody's told me they're the same thing."

> "I'd use something like this if it took less than 5 minutes and didn't require me to create an account. I'm not creating another account."

### Surprising insight
Marcus didn't know that GitHub Copilot Individual ($10/seat) and Cursor Pro ($20/seat) serve nearly identical purposes. He was paying for both for his entire team — $30/seat/month — when either one alone would suffice. This is the most common overlap we see.

### Product changes inspired
- "No account required" became a hard requirement, not a nice-to-have
- The overlap detection rule was prioritized as the highest-value audit rule
- The form needs to be completable in under 2 minutes — we added a progress indicator

---

## Interview 2

**Name:** Priya S.  
**Role:** Founder (solo)  
**Company stage:** Pre-seed, bootstrapped  
**Date:** April 2025

### Background
Priya is building a content automation tool as a solo founder. She uses AI tools heavily for both building the product and running the business.

### Direct quotes

> "I'm paying $20 for ChatGPT Plus, $20 for Claude Pro, and $20 for Cursor. That's $60/month. I know that's probably too much but I don't know which one to cut."

> "The problem is I use them for different things. ChatGPT for writing, Claude for coding, Cursor for... also coding. So maybe I don't need both Claude and Cursor?"

> "If you could just tell me 'cut this one, keep that one, here's why' — that would be worth a lot to me. I don't need a dashboard. I need a decision."

### Surprising insight
Priya was using Claude for coding assistance AND Cursor (which uses Claude under the hood). She was effectively paying for Claude twice. This validated the "overlapping subscriptions" rule and the importance of explaining *why* tools overlap, not just that they do.

### Product changes inspired
- Recommendation cards now explain the overlap in plain English ("Cursor uses Claude under the hood — you're paying for the same model twice")
- The "reasoning" section in each recommendation card became more prominent
- We added the "Why we recommend this" expandable section

---

## Interview 3

**Name:** David K.  
**Role:** VP Engineering  
**Company stage:** Series A ($8M raised, 35 people)  
**Date:** April 2025

### Background
David manages a 12-person engineering team. The company has a formal procurement process but AI tools have been purchased ad-hoc by individual engineers.

### Direct quotes

> "We have a mess. Some engineers are on GitHub Copilot Individual, some are on Business, some have Cursor. Nobody knows what the total spend is because it's spread across 6 different credit cards."

> "The enterprise plan thing is real. Someone signed us up for ChatGPT Enterprise and we're paying $60/seat for 15 seats. That's $900/month. We don't use any of the enterprise features — no SSO, no audit logs. We just needed the higher message limits."

> "What I actually need is something I can show my CFO. Like, 'here's what we're spending, here's what we should be spending, here's the difference.' A shareable report."

### Surprising insight
At Series A, the problem isn't individual tool costs — it's the lack of visibility across the team. David didn't know his total AI spend because it was fragmented. The shareable audit URL became a priority feature specifically because of this interview.

### Product changes inspired
- The shareable URL feature was elevated from "nice to have" to "must have"
- The spend breakdown table was added to the results page (showing per-tool costs)
- The "total annual spend" metric was added to the savings hero section
- We added a note about the audit being shareable in the results page header
