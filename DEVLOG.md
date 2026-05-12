# Development Log

## Day 1 — 2025-05-05

**Hours worked:** 6

**What I did:**
Set up the Next.js 15 project with TypeScript, Tailwind CSS, and all core dependencies. Spent the first hour deciding on the tech stack — specifically whether to use Zustand or Context API for state. Went with Zustand because the `persist` middleware makes localStorage sync trivial, and the devtools are excellent for debugging form state.

Designed the core TypeScript interfaces in `types/audit.ts`. This took longer than expected because I had to think carefully about the data model — specifically how to represent the relationship between a tool entry (what the user inputs) and a recommendation (what the engine outputs). Ended up with a clean separation: `ToolEntry` for input, `Recommendation` for output, `AuditResult` as the aggregate.

Started the pricing config file. Verified all prices against official pages — Cursor, GitHub Copilot, Claude, ChatGPT. This is tedious but critical. One wrong price and the whole audit is untrustworthy.

**What I learned:**
Zod v4 changed the API for number validation — `invalid_type_error` is no longer valid, it's just `error`. Spent 20 minutes debugging a TypeScript error before realizing the library had a major version bump.

**Blockers / what I'm stuck on:**
Tailwind v4 has a different config format than v3. The `darkMode: ["class"]` syntax is no longer valid — it's just `"class"`. Need to audit all Tailwind config assumptions.

**Plan for tomorrow:**
Build the audit engine with all 6 rules. Write tests first (TDD approach). Then build the form components.

---

## Day 2 — 2025-05-06

**Hours worked:** 8

**What I did:**
Built the entire audit engine (`lib/audit-engine.ts`). Started with the test file — wrote 19 test cases covering all the rules before writing a single line of engine code. This forced me to think clearly about edge cases: what happens with empty tools? What if savings exceed total spend? What if a team is exactly at the minimum seat threshold?

The deduplication logic was the trickiest part. If a tool has both an "overlapping subscription" recommendation AND a "downgrade" recommendation, we should only show the consolidation one — it's the higher-impact action. Implemented a simple priority system: consolidate/cancel beats downgrade.

Verified all 9 tool pricing configs against official pages. Added `lastVerified` dates to every entry so we know when to re-check.

**What I learned:**
The `nanoid` package generates URL-safe IDs by default, which is exactly what we need for shareable audit URLs. No need to sanitize.

Pure functions are dramatically easier to test than stateful code. The audit engine being a pure `(input) => output` function means tests are just data in, assertions out. No mocking, no setup, no teardown.

**Blockers / what I'm stuck on:**
The overlapping tools detection needs to be smarter. Currently it just checks if two tools are in the "overlapping" list, but it should also consider the use case. If someone uses Cursor for coding AND Claude for writing, that's not really overlap. Punting this to v2 — for now, the list is conservative enough.

**Plan for tomorrow:**
Build the form UI. Focus on the tool card component — it needs to be clean, accessible, and handle the dynamic plan selector (plans change based on selected tool).

---

## Day 3 — 2025-05-07

**Hours worked:** 7

**What I did:**
Built all the UI components: Button, Card, Badge, Input, Label, Select, Progress, Skeleton, Tooltip, Separator. Wrote these from scratch using Radix UI primitives rather than copying from shadcn/ui — wanted full control over the styling and variants.

Built the `ToolCard` component. The tricky part was the plan selector — it needs to show plans for the currently selected tool, and reset when the tool changes. Used `useFormContext` from React Hook Form to access the parent form state, and `watch` to reactively update the plan options.

Built the `AuditForm` component. Implemented the honeypot field for bot detection (hidden input that real users never fill, bots always do). Added the Zod validation schema with proper error messages.

**What I learned:**
React Hook Form's `useFieldArray` is excellent for dynamic form fields. The `append`, `remove`, and `fields` API is clean and the performance is good even with 9 tool cards.

Framer Motion's `AnimatePresence` with `mode="popLayout"` gives beautiful enter/exit animations for the tool cards without any layout jank.

**Blockers / what I'm stuck on:**
The `lucide-react` v1.x package removed some icons that were in v0.x — specifically `Twitter`, `Github`, and `Linkedin`. Had to replace with inline SVGs. Not ideal but functional.

**Plan for tomorrow:**
Build the results page. This is the most complex page — needs the savings hero, recommendation cards, spend breakdown table, AI summary, and lead capture form.

---

## Day 4 — 2025-05-08

**Hours worked:** 9

**What I did:**
Built the results page. The `SavingsHero` component with animated counters was satisfying to build — the `useAnimatedCounter` hook uses `requestAnimationFrame` with an ease-out cubic curve for smooth counting animations.

Built the `RecommendationCard` component with expandable reasoning. The expand/collapse uses Framer Motion for smooth height animation. Each card shows the severity badge, type label, savings amount, and a "Why we recommend this" toggle.

Built the `LeadCapture` component. Implemented the honeypot field again here. Added rate limiting on the API route — simple in-memory Map for now, with a note to replace with Redis at scale.

The results page is a Server Component that fetches from Supabase, then passes data to a Client Component for interactivity. This pattern gives us proper OG metadata for sharing while keeping the interactive parts client-side.

**What I learned:**
Next.js 15's `params` is now a Promise — you need to `await params` in Server Components. This caught me off guard and caused a build error.

The `require()` call inside JSX for dynamic icon lookup is a code smell. Refactored to pass the icon as a prop instead.

**Blockers / what I'm stuck on:**
The AI summary API sometimes returns an empty string from Claude. Added a check for this and fall back to the template summary. Need to add better error handling around the Anthropic SDK.

**Plan for tomorrow:**
Build the landing page sections (Hero, Features, How It Works, FAQ, CTA). Focus on the animations and making it feel premium.

---

## Day 5 — 2025-05-09

**Hours worked:** 7

**What I did:**
Built all landing page sections. The Hero section uses a radial gradient background with a subtle grid pattern — inspired by Linear's landing page. The tool logos at the bottom are small pill badges with gradient backgrounds.

The FAQ uses Radix UI's Accordion primitive with custom styling. The accordion animation uses CSS variables from Radix (`--radix-accordion-content-height`) for smooth height transitions.

Built the Navbar with scroll-aware styling — it becomes frosted glass when the user scrolls down. The mobile menu uses Framer Motion's `AnimatePresence` for smooth open/close.

Set up the CI workflow with GitHub Actions. The pipeline: install → lint → typecheck → test → build. Added a security audit step that runs `npm audit` but doesn't fail the build (too many false positives from transitive dependencies).

**What I learned:**
Framer Motion's `whileInView` with `viewport={{ once: true }}` is the cleanest way to trigger scroll animations. No need for Intersection Observer boilerplate.

**Blockers / what I'm stuck on:**
The Tailwind v4 config format is different from v3 in several ways. The `backgroundImage` utilities work differently. Had to adjust the gradient definitions.

**Plan for tomorrow:**
Write all documentation files. Set up the Supabase schema. Final polish pass on the UI.

---

## Day 6 — 2025-05-10

**Hours worked:** 6

**What I did:**
Wrote all documentation files: README, ARCHITECTURE, PRICING_DATA, PROMPTS, GTM, ECONOMICS, METRICS, LANDING_COPY, USER_INTERVIEWS, REFLECTION, TESTS.

Set up the Supabase schema with proper RLS policies. Tested the full flow locally: form submission → audit engine → save to DB → AI summary → results page → lead capture → email.

Fixed several edge cases:
- Empty tools array now returns a clean "no recommendations" state
- Zero-spend tools don't trigger false recommendations
- Annual savings are capped at total annual spend (can't save more than you spend)

Added the `NEXT_PUBLIC_APP_URL` environment variable for proper OG metadata and shareable URLs.

**What I learned:**
Supabase's service role key bypasses RLS — this is intentional for server-side operations but needs to be kept strictly server-side. Never expose it to the client.

**Blockers / what I'm stuck on:**
The OG image generation (`/api/og`) is not yet implemented — it would require `@vercel/og` and a custom image template. Punting to v2.

**Plan for tomorrow:**
Final testing pass. Deploy to Vercel. Write the DEVLOG and REFLECTION.

---

## Day 7 — 2025-05-11

**Hours worked:** 5

**What I did:**
Final testing pass. Ran the full test suite — 19/19 passing. Ran `npm run build` — clean build, no errors. Ran `npm run typecheck` — no TypeScript errors.

Deployed to Vercel. Set all environment variables. Tested the production deployment:
- Landing page loads correctly
- Audit form persists across reloads (localStorage working)
- Audit engine produces correct recommendations
- Results page loads from DB for shared links
- Lead capture sends email via Resend
- AI summary generates correctly (falls back gracefully when rate limited)

Fixed one production bug: the `require()` call in `results-client.tsx` for dynamic icon lookup doesn't work in the Edge runtime. Replaced with a static import map.

**What I learned:**
Vercel's Edge runtime doesn't support `require()` — everything needs to be ESM. This is a good constraint that forces cleaner code.

The Anthropic SDK's error handling is excellent — it throws typed errors that are easy to catch and handle gracefully.

**Blockers / what I'm stuck on:**
The OG image for shared audits is a plain text URL right now. A proper OG image with the savings amount and a visual would significantly improve social sharing. This is the top priority for v2.

**Final state:**
- 19/19 tests passing
- Clean TypeScript build
- Deployed to Vercel
- All core features working
- Documentation complete
