# Unit Economics

## Business model

SpendAudit is a free tool. The business model is lead generation for Credex's startup credit programs.

**Revenue mechanism:**
1. User runs free audit
2. If savings > $500/month, we prominently promote Credex consultation
3. Credex helps the startup access AI credits from provider partners
4. Credex earns a fee from the credit program (not from the startup)

This is a classic "free tool → qualified lead → paid service" funnel.

---

## Cost to run SpendAudit

### Infrastructure costs (per month)

| Service | Plan | Cost | Notes |
|---|---|---|---|
| Vercel | Pro | $20 | Needed for production SLAs |
| Supabase | Pro | $25 | 8GB database, 250GB bandwidth |
| Resend | Starter | $20 | 50,000 emails/month |
| Anthropic API | Pay-as-you-go | ~$50 | At 10k audits/month, ~$0.005/audit |
| Domain | Annual | ~$2/month | spendaudit.ai |
| **Total** | | **~$117/month** | |

### Cost per audit

At 10,000 audits/month:
- Infrastructure: $117 / 10,000 = $0.012/audit
- Anthropic API: ~$0.005/audit (Claude 3.5 Haiku, ~200 tokens)
- **Total: ~$0.017/audit**

At 1,000 audits/month (early stage):
- Infrastructure: $117 / 1,000 = $0.117/audit
- Anthropic API: ~$0.005/audit
- **Total: ~$0.12/audit**

The unit economics improve dramatically with scale. At 1,000 audits/month, we're spending $120/month to run the tool. At 10,000 audits/month, we're spending $170/month.

---

## Revenue model

### Credex credit program fees

Credex earns fees from AI providers for facilitating startup credit applications. The exact fee structure is confidential, but the economics work as follows:

- Average credit deal size: $500–$2,000 (credits applied to startup's account)
- Credex fee: ~15–20% of credit value
- Average revenue per deal: ~$150–$400

### Conversion assumptions

| Metric | Conservative | Optimistic |
|---|---|---|
| Monthly audits | 1,000 | 10,000 |
| Email capture rate | 20% | 30% |
| High-savings leads (>$500/mo) | 30% of emails | 40% of emails |
| Credex consultation rate | 10% of high-savings | 15% of high-savings |
| Deal close rate | 40% | 60% |
| Average revenue per deal | $200 | $300 |

### Revenue projections

**Conservative (1,000 audits/month):**
- Emails captured: 200
- High-savings leads: 60
- Consultations booked: 6
- Deals closed: 2.4
- Monthly revenue: ~$480

**Optimistic (10,000 audits/month):**
- Emails captured: 3,000
- High-savings leads: 1,200
- Consultations booked: 180
- Deals closed: 108
- Monthly revenue: ~$32,400

---

## Customer acquisition cost (CAC)

### Organic channels (target)

| Channel | Cost | Signups | CAC |
|---|---|---|---|
| Product Hunt | $0 (time) | 300 | ~$0 |
| HN Show HN | $0 (time) | 150 | ~$0 |
| Twitter content | $0 (time) | 50/week | ~$0 |
| SEO | $0 (time) | 200/month | ~$0 |

For organic channels, CAC is effectively $0 in cash — the cost is founder time.

### Paid channels (future)

If we run paid acquisition:
- Target: $5–$15 CAC for an audit run
- Target: $20–$50 CAC for an email lead
- Target: $200–$500 CAC for a Credex consultation

At $300 average revenue per deal and 40% close rate, we can afford up to $120 CAC for a consultation booking.

---

## Break-even analysis

Monthly fixed costs: ~$117

At $200 average revenue per deal:
- Need 0.6 deals/month to break even
- That's 6 consultations booked (at 10% close rate)
- That's 20 high-savings leads (at 30% consultation rate)
- That's 67 email captures (at 30% high-savings rate)
- That's 335 audits run (at 20% email capture rate)

**Break-even: 335 audits/month.** This is achievable in week 1 of a Product Hunt launch.

---

## LTV considerations

The current model is transactional (one-time credit deal). Future LTV opportunities:

1. **Recurring audits:** Users re-run audits quarterly as their stack changes. Each re-run is a new lead opportunity.

2. **Pricing alerts:** Users subscribe to get notified when tool prices change. This creates a recurring touchpoint.

3. **Team plans:** Larger teams pay for a managed audit service with quarterly reviews and recommendations.

4. **Referrals:** Users who save money refer colleagues. Viral coefficient of 0.3–0.5 means each user brings 0.3–0.5 new users.
