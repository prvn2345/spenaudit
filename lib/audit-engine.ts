/**
 * Credex SpendAudit — Deterministic Audit Engine
 *
 * Applies six rule categories to an AuditRequest and produces an AuditReport.
 * Zero AI involvement in financial calculations — every number is derived from
 * verified pricing data in config/pricing.ts.
 *
 * Rule categories:
 *   R1 — Seat utilization (team plan for too few users)
 *   R2 — Overlapping subscriptions (two tools serving the same purpose)
 *   R3 — Enterprise overkill (enterprise tier for a small team)
 *   R4 — API cost optimization (model routing, caching, batch API)
 *   R5 — Credex credit opportunities (eligible vendors with available credits)
 *   R6 — Annual billing arbitrage (monthly vs annual pricing gap)
 */

import { nanoid } from "nanoid";
import type {
  AuditRequest,
  AuditReport,
  AuditFinding,
  AiVendor,
  SubscriptionEntry,
} from "@/types/audit";
import {
  VENDOR_CATALOG,
  OVERLAPPING_VENDOR_PAIRS,
  CREDEX_CREDIT_ELIGIBLE,
  CREDEX_CREDIT_CEILING,
} from "@/config/pricing";

// ─── R1: Seat Utilization ─────────────────────────────────────────────────────

function applySeatUtilizationRule(
  entry: SubscriptionEntry,
  headcount: number
): AuditFinding | null {
  const catalog = VENDOR_CATALOG[entry.vendor];
  if (!catalog) return null;

  const activePlan = catalog.plans.find(
    (p) => p.planId === entry.planId || p.displayName.toLowerCase() === entry.planId.toLowerCase()
  );
  if (!activePlan) return null;

  const isGroupPlan =
    activePlan.displayName.toLowerCase().includes("team") ||
    activePlan.displayName.toLowerCase().includes("business") ||
    activePlan.displayName.toLowerCase().includes("enterprise");

  if (!isGroupPlan) return null;

  const betterPlan = catalog.plans.find(
    (p) =>
      p.displayName.toLowerCase().includes("pro") ||
      p.displayName.toLowerCase().includes("individual") ||
      p.displayName.toLowerCase().includes("plus")
  );
  if (!betterPlan) return null;

  const seats = Math.max(entry.seatCount, 1);
  // Group plans need at least 5 people to justify the overhead
  const groupThreshold = Math.max(activePlan.minimumSeats ?? 5, 5);

  if (seats >= groupThreshold) return null;

  const projectedBill = betterPlan.pricePerSeatMonthly * seats;
  const savings = entry.monthlyBill - projectedBill;
  if (savings <= 0) return null;

  return {
    uid: nanoid(),
    vendor: entry.vendor,
    findingType: "downgrade",
    impactLevel: savings > 100 ? "high" : "medium",
    headline: `Downgrade ${catalog.displayName} from ${activePlan.displayName} to ${betterPlan.displayName}`,
    summary: `You're on a ${activePlan.displayName} plan with only ${seats} seat${seats > 1 ? "s" : ""}. This tier is designed for teams of ${groupThreshold}+.`,
    rationale: `${activePlan.displayName} plans bundle admin features — SSO, audit logs, centralized billing — that add overhead without value at ${seats} seats. ${betterPlan.displayName} at $${betterPlan.pricePerSeatMonthly}/seat covers everything you actually use. Upgrade when you cross ${groupThreshold} people or face compliance requirements.`,
    currentMonthlyBill: entry.monthlyBill,
    projectedMonthlyBill: projectedBill,
    monthlySavings: savings,
    annualSavings: savings * 12,
    suggestedPlan: betterPlan.displayName,
    credexOpportunity: false,
  };
}

// ─── R2: Overlapping Subscriptions ───────────────────────────────────────────

function applyOverlapRule(subscriptions: SubscriptionEntry[]): AuditFinding[] {
  const findings: AuditFinding[] = [];
  const activeVendors = new Set(subscriptions.map((s) => s.vendor));

  for (const [vendorA, vendorB] of OVERLAPPING_VENDOR_PAIRS) {
    if (!activeVendors.has(vendorA) || !activeVendors.has(vendorB)) continue;

    const subA = subscriptions.find((s) => s.vendor === vendorA)!;
    const subB = subscriptions.find((s) => s.vendor === vendorB)!;
    const catalogA = VENDOR_CATALOG[vendorA];
    const catalogB = VENDOR_CATALOG[vendorB];

    // Keep the cheaper one, flag the more expensive for cancellation
    const [keepSub, dropSub, keepCatalog, dropCatalog] =
      subA.monthlyBill <= subB.monthlyBill
        ? [subA, subB, catalogA, catalogB]
        : [subB, subA, catalogB, catalogA];

    findings.push({
      uid: nanoid(),
      vendor: dropSub.vendor,
      findingType: "consolidate",
      impactLevel: dropSub.monthlyBill > 50 ? "high" : "medium",
      headline: `Consolidate: cancel ${dropCatalog.displayName}, keep ${keepCatalog.displayName}`,
      summary: `You're paying for both ${catalogA.displayName} and ${catalogB.displayName}, which serve overlapping purposes. That's redundant spend.`,
      rationale: `${catalogA.displayName} and ${catalogB.displayName} both provide ${catalogA.segment === "ide" ? "AI-assisted coding" : "AI chat"} capabilities. Running both means paying twice for similar value. ${keepCatalog.displayName} at $${keepSub.monthlyBill}/month covers the same core use cases. Cancel ${dropCatalog.displayName} to eliminate the overlap immediately.`,
      currentMonthlyBill: dropSub.monthlyBill,
      projectedMonthlyBill: 0,
      monthlySavings: dropSub.monthlyBill,
      annualSavings: dropSub.monthlyBill * 12,
      credexOpportunity: false,
    });
  }

  return findings;
}

// ─── R3: Enterprise Overkill ──────────────────────────────────────────────────

function applyEnterpriseOverkillRule(
  entry: SubscriptionEntry,
  headcount: number
): AuditFinding | null {
  const catalog = VENDOR_CATALOG[entry.vendor];
  if (!catalog) return null;

  const activePlan = catalog.plans.find(
    (p) => p.planId === entry.planId || p.displayName.toLowerCase() === entry.planId.toLowerCase()
  );
  if (!activePlan?.requiresEnterpriseSales) return null;

  // Enterprise is appropriate at 20+ people
  if (headcount >= 20) return null;

  const bestNonEnterprisePlan = catalog.plans
    .filter((p) => !p.requiresEnterpriseSales && p.pricePerSeatMonthly > 0)
    .sort((a, b) => b.pricePerSeatMonthly - a.pricePerSeatMonthly)[0];

  if (!bestNonEnterprisePlan) return null;

  const seats = Math.max(entry.seatCount, 1);
  const projectedBill = bestNonEnterprisePlan.pricePerSeatMonthly * seats;
  const savings = entry.monthlyBill - projectedBill;
  if (savings <= 0) return null;

  return {
    uid: nanoid(),
    vendor: entry.vendor,
    findingType: "downgrade",
    impactLevel: "high",
    headline: `Drop ${catalog.displayName} Enterprise — you don't need it at ${headcount} people`,
    summary: `Enterprise plans are built for 20+ person teams with dedicated IT and compliance requirements. At ${headcount} people, you're paying for overhead you're not using.`,
    rationale: `Enterprise features — SAML SSO, advanced audit logs, dedicated support SLAs, custom data retention — are designed for companies with compliance teams and IT departments. With ${headcount} people, ${bestNonEnterprisePlan.displayName} at $${bestNonEnterprisePlan.pricePerSeatMonthly}/seat gives you everything you actually need. Revisit Enterprise when you hit 20+ people or face a compliance requirement.`,
    currentMonthlyBill: entry.monthlyBill,
    projectedMonthlyBill: projectedBill,
    monthlySavings: savings,
    annualSavings: savings * 12,
    suggestedPlan: bestNonEnterprisePlan.displayName,
    credexOpportunity: false,
  };
}

// ─── R4: API Cost Optimization ────────────────────────────────────────────────

function applyApiOptimizationRule(
  entry: SubscriptionEntry,
  workflow: string
): AuditFinding | null {
  const isApiVendor =
    entry.vendor === "anthropic-api" || entry.vendor === "openai-api";
  if (!isApiVendor || entry.monthlyBill < 200) return null;

  const catalog = VENDOR_CATALOG[entry.vendor];
  const reductionRate = workflow === "data" ? 0.25 : 0.35;
  const estimatedSavings = Math.round(entry.monthlyBill * reductionRate);

  const optimizationTips =
    entry.vendor === "openai-api"
      ? [
          "Route non-critical tasks to GPT-4o mini ($0.15/MTok vs $2.50/MTok for GPT-4o)",
          "Use the Batch API for async workloads — 50% discount across all models",
          "Implement prompt caching to avoid re-processing repeated context",
        ]
      : [
          "Route simple tasks to Claude 3.5 Haiku ($0.80/MTok vs $3/MTok for Sonnet)",
          "Enable prompt caching — up to 90% discount on cached tokens",
          "Use streaming to reduce perceived latency without extra cost",
        ];

  return {
    uid: nanoid(),
    vendor: entry.vendor,
    findingType: "optimize",
    impactLevel: estimatedSavings > 200 ? "high" : "medium",
    headline: `Optimize ${catalog.displayName} usage — estimated ${Math.round(reductionRate * 100)}% reduction`,
    summary: `At $${entry.monthlyBill}/month, there's likely significant room for model routing and caching optimizations.`,
    rationale: `Your ${catalog.displayName} spend suggests you're using premium models for tasks that cheaper models handle equally well. ${optimizationTips.join(". ")}. These are standard cost-engineering practices used by teams at your scale — none require architectural changes.`,
    currentMonthlyBill: entry.monthlyBill,
    projectedMonthlyBill: entry.monthlyBill - estimatedSavings,
    monthlySavings: estimatedSavings,
    annualSavings: estimatedSavings * 12,
    credexOpportunity: true,
  };
}

// ─── R5: Credex Credit Opportunities ─────────────────────────────────────────

function applyCredexCreditRule(entry: SubscriptionEntry): AuditFinding | null {
  if (!CREDEX_CREDIT_ELIGIBLE.includes(entry.vendor)) return null;
  if (entry.monthlyBill < 50) return null;

  const ceiling = CREDEX_CREDIT_CEILING[entry.vendor];
  if (!ceiling) return null;

  const catalog = VENDOR_CATALOG[entry.vendor];
  const monthsCovered = Math.floor(ceiling / entry.monthlyBill);

  return {
    uid: nanoid(),
    vendor: entry.vendor,
    findingType: "credits",
    impactLevel: "medium",
    headline: `Apply for $${ceiling} in ${catalog.displayName} credits via Credex`,
    summary: `Credex partners with ${catalog.displayName} to provide startup credits. At your current spend, $${ceiling} covers approximately ${monthsCovered} month${monthsCovered > 1 ? "s" : ""} of usage.`,
    rationale: `Startup credit programs exist specifically to reduce early-stage AI infrastructure costs. Credex has relationships with ${catalog.displayName} and other AI providers to help qualifying startups access these programs. The application takes ~15 minutes and credits are typically approved within 2 weeks.`,
    currentMonthlyBill: entry.monthlyBill,
    projectedMonthlyBill: 0,
    monthlySavings: entry.monthlyBill,
    annualSavings: Math.min(ceiling, entry.monthlyBill * 12),
    credexOpportunity: true,
    ctaUrl: "https://credex.ai/credits",
  };
}

// ─── R6: Annual Billing Arbitrage ─────────────────────────────────────────────

function applyAnnualBillingRule(entry: SubscriptionEntry): AuditFinding | null {
  const catalog = VENDOR_CATALOG[entry.vendor];
  if (!catalog) return null;

  const activePlan = catalog.plans.find(
    (p) => p.planId === entry.planId || p.displayName.toLowerCase() === entry.planId.toLowerCase()
  );
  if (!activePlan?.pricePerSeatAnnual) return null;

  const seats = Math.max(entry.seatCount, 1);
  const monthlyTotal = activePlan.pricePerSeatMonthly * seats;
  const annualEquivalent = activePlan.pricePerSeatAnnual * seats;
  const savings = monthlyTotal - annualEquivalent;

  if (savings < 5) return null;

  // Only flag if they appear to be on monthly billing
  const likelyMonthlyBilling =
    Math.abs(entry.monthlyBill - monthlyTotal) < monthlyTotal * 0.1;
  if (!likelyMonthlyBilling) return null;

  const discountPct = Math.round((savings / monthlyTotal) * 100);

  return {
    uid: nanoid(),
    vendor: entry.vendor,
    findingType: "optimize",
    impactLevel: "low",
    headline: `Switch ${catalog.displayName} to annual billing — save ${discountPct}%`,
    summary: `Annual billing for ${catalog.displayName} ${activePlan.displayName} saves $${savings.toFixed(2)}/month ($${(savings * 12).toFixed(2)}/year) with no change in functionality.`,
    rationale: `At ${seats} seat${seats > 1 ? "s" : ""}, switching from $${activePlan.pricePerSeatMonthly}/seat/month to $${activePlan.pricePerSeatAnnual}/seat/month saves ${discountPct}% with zero workflow impact. Only do this if you're confident you'll use the tool for 12+ months — the savings don't justify the commitment otherwise.`,
    currentMonthlyBill: entry.monthlyBill,
    projectedMonthlyBill: annualEquivalent,
    monthlySavings: savings,
    annualSavings: savings * 12,
    credexOpportunity: false,
  };
}

// ─── Deduplication ────────────────────────────────────────────────────────────
// If a vendor has both a consolidation finding and a downgrade finding,
// the consolidation takes priority — no point downgrading something you're canceling.

function deduplicateFindings(findings: AuditFinding[]): AuditFinding[] {
  const byVendor = new Map<AiVendor, AuditFinding[]>();

  for (const finding of findings) {
    const existing = byVendor.get(finding.vendor) ?? [];
    existing.push(finding);
    byVendor.set(finding.vendor, existing);
  }

  const result: AuditFinding[] = [];

  for (const [, vendorFindings] of byVendor) {
    const hasConsolidation = vendorFindings.some(
      (f) => f.findingType === "consolidate" || f.findingType === "cancel"
    );

    for (const finding of vendorFindings) {
      if (hasConsolidation && finding.findingType === "downgrade") continue;
      result.push(finding);
    }
  }

  return result;
}

// ─── Health Score ─────────────────────────────────────────────────────────────

function computeHealthScore(
  totalSpend: number,
  totalSavings: number
): number {
  if (totalSpend === 0) return 100;
  const wasteRatio = totalSavings / totalSpend;
  return Math.max(0, Math.min(100, Math.round((1 - wasteRatio) * 100)));
}

// ─── Main Entry Point ─────────────────────────────────────────────────────────

export function runAudit(request: AuditRequest): AuditReport {
  const { subscriptions, headcount, primaryWorkflow } = request;
  const rawFindings: AuditFinding[] = [];
  const seenOverlapPairs = new Set<string>();

  // Per-subscription rules
  for (const sub of subscriptions) {
    const r1 = applySeatUtilizationRule(sub, headcount);
    if (r1) rawFindings.push(r1);

    const r3 = applyEnterpriseOverkillRule(sub, headcount);
    if (r3) rawFindings.push(r3);

    const r4 = applyApiOptimizationRule(sub, primaryWorkflow);
    if (r4) rawFindings.push(r4);

    const r5 = applyCredexCreditRule(sub);
    if (r5) rawFindings.push(r5);

    const r6 = applyAnnualBillingRule(sub);
    if (r6) rawFindings.push(r6);
  }

  // Cross-subscription overlap rule
  const overlapFindings = applyOverlapRule(subscriptions);
  for (const finding of overlapFindings) {
    const pairKey = [finding.vendor, finding.suggestedVendor].sort().join("|");
    if (!seenOverlapPairs.has(pairKey)) {
      seenOverlapPairs.add(pairKey);
      rawFindings.push(finding);
    }
  }

  // Deduplicate and sort by impact
  const findings = deduplicateFindings(rawFindings).sort(
    (a, b) => b.monthlySavings - a.monthlySavings
  );

  // Aggregate totals
  const totalCurrentSpend = subscriptions.reduce(
    (acc, s) => acc + s.monthlyBill,
    0
  );
  const rawSavings = findings.reduce((acc, f) => acc + f.monthlySavings, 0);
  const totalMonthlySavings = Math.min(rawSavings, totalCurrentSpend);
  const totalProjectedSpend = Math.max(0, totalCurrentSpend - totalMonthlySavings);
  const totalAnnualSavings = totalMonthlySavings * 12;
  const savingsRatio =
    totalCurrentSpend > 0
      ? Math.round((totalMonthlySavings / totalCurrentSpend) * 100)
      : 0;

  return {
    reportId: nanoid(12),
    generatedAt: new Date().toISOString(),
    request,
    findings,
    totalCurrentSpend,
    totalProjectedSpend,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsRatio,
    healthScore: computeHealthScore(totalCurrentSpend, totalMonthlySavings),
  };
}

// ─── Fallback Narrative ───────────────────────────────────────────────────────

export function buildFallbackNarrative(report: AuditReport): string {
  const { totalMonthlySavings, totalAnnualSavings, findings, request } = report;

  if (totalMonthlySavings < 10) {
    return `Your AI tool stack is well-optimized. Across ${request.subscriptions.length} subscription${request.subscriptions.length > 1 ? "s" : ""} for a ${request.headcount}-person team, we found minimal waste. Your current spend of $${report.totalCurrentSpend}/month is reasonable for your use case. Keep an eye on API costs as your team scales — that's typically where spend accelerates fastest.`;
  }

  const topFinding = findings[0];
  const credexFindings = findings.filter((f) => f.credexOpportunity);

  let narrative = `Your ${request.headcount}-person team is spending $${report.totalCurrentSpend}/month on AI tools, but we found $${totalMonthlySavings}/month ($${totalAnnualSavings}/year) in potential savings. `;

  if (topFinding) {
    narrative += `The biggest opportunity: ${topFinding.headline.toLowerCase()}, saving $${topFinding.monthlySavings}/month. `;
  }

  if (credexFindings.length > 0) {
    narrative += `You're also eligible for startup credits through Credex that could offset additional costs. `;
  }

  narrative += `Implementing these ${findings.length} recommendation${findings.length > 1 ? "s" : ""} would reduce your AI spend by ${report.savingsRatio}%.`;

  return narrative;
}
