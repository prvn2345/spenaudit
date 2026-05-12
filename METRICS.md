# Metrics

## North Star Metric

**Audits completed per week**

This is the single metric that drives everything else. More audits = more leads = more Credex revenue. It's also a proxy for product quality — if the audit is valuable, people complete it and share it.

---

## Primary metrics

### Acquisition
| Metric | Target (Month 1) | Target (Month 3) | Target (Month 6) |
|---|---|---|---|
| Weekly audits run | 100 | 500 | 2,000 |
| Unique visitors | 500 | 2,500 | 10,000 |
| Audit start rate | 20% | 25% | 30% |
| Audit completion rate | 70% | 75% | 80% |

### Activation
| Metric | Target | Notes |
|---|---|---|
| Time to first recommendation | <5 seconds | Audit engine is synchronous |
| Email capture rate | 25% | Of users who see results |
| High-savings email capture rate | 40% | Of users with >$500/month savings |

### Revenue
| Metric | Target (Month 3) | Target (Month 6) |
|---|---|---|
| Credex consultations booked | 10/month | 50/month |
| Consultation-to-deal rate | 40% | 50% |
| Monthly revenue | $800 | $7,500 |

### Retention
| Metric | Target | Notes |
|---|---|---|
| 30-day re-audit rate | 15% | Users who run a second audit |
| Email open rate | 35% | For audit confirmation emails |
| Email click rate | 15% | For audit confirmation emails |

---

## Secondary metrics

### Product quality
- **Average recommendations per audit:** 2–4 (too few = not useful, too many = overwhelming)
- **Average monthly savings found:** $300–$800 (validates the problem is real)
- **% audits with >$500/month savings:** 30–40% (validates Credex CTA relevance)

### Technical
- **Audit engine latency:** <10ms (pure CPU, no network)
- **Results page load time:** <2 seconds (including DB fetch)
- **AI summary generation time:** <3 seconds (Claude 3.5 Haiku)
- **API error rate:** <1% (with graceful fallback)

### Sharing
- **Shared audit URLs created:** 20% of audits
- **Shared URL click-through rate:** 30% (of people who receive a shared link)
- **Viral coefficient:** 0.3 (each user brings 0.3 new users)

---

## Anti-metrics (things we explicitly don't optimize for)

- **Time on site:** We want users to get their answer and leave. Long sessions mean confusion.
- **Page views per session:** Same reason. One session, one audit, one result.
- **Email list size:** We only want qualified leads. A large unqualified list is noise.

---

## Measurement setup

### Analytics
- **Vercel Analytics:** Page views, unique visitors, geographic distribution
- **Custom events:** Audit started, audit completed, email captured, Credex CTA clicked
- **Supabase:** Audit count, lead count, savings distribution

### Custom event tracking

```typescript
// Events to track
type AnalyticsEvent =
  | { name: "audit_started"; properties: { tool_count: number } }
  | { name: "audit_completed"; properties: { tool_count: number; monthly_savings: number; recommendation_count: number } }
  | { name: "email_captured"; properties: { monthly_savings: number; is_high_savings: boolean } }
  | { name: "credex_cta_clicked"; properties: { monthly_savings: number } }
  | { name: "audit_shared"; properties: { method: "copy" | "twitter" } }
  | { name: "recommendation_expanded"; properties: { type: string; severity: string } };
```

### Weekly review cadence

Every Monday, review:
1. Audits run (vs. prior week)
2. Email capture rate (vs. prior week)
3. Top acquisition sources (where are users coming from?)
4. Average savings found (is the engine finding real opportunities?)
5. Any errors or fallbacks triggered (API failures, DB errors)

---

## Experiment backlog

1. **A/B test:** "Run my free audit" vs "Find my savings" as primary CTA
2. **A/B test:** Show savings estimate on landing page vs. don't (does it increase or decrease conversion?)
3. **A/B test:** Email capture before vs. after showing results
4. **Feature test:** Add a "quick audit" mode with just 3 fields (tool, plan, spend) vs. full form
