/**
 * Audit Engine Test Suite
 *
 * Validates the deterministic rules-based engine against known inputs.
 * No mocking, no network calls — pure function testing.
 *
 * Coverage:
 *   - Downgrade recommendations (R1, R3)
 *   - Overlapping subscription detection (R2)
 *   - Optimized spend detection (no false positives)
 *   - Enterprise overkill detection (R3)
 *   - Annual savings calculation accuracy
 *   - Edge cases (empty input, zero spend, uniqueness)
 */

import { describe, it, expect } from "vitest";
import { runAudit, buildFallbackNarrative } from "@/lib/audit-engine";
import type { AuditRequest } from "@/types/audit";

// ─── Suite 1: Downgrade Recommendations ──────────────────────────────────────

describe("Downgrade Recommendations", () => {
  it("flags Claude Team plan for a 2-person team", () => {
    const request: AuditRequest = {
      subscriptions: [
        {
          vendor: "claude",
          planId: "claude-team",
          monthlyBill: 60,
          seatCount: 2,
        },
      ],
      headcount: 2,
      primaryWorkflow: "writing",
    };

    const report = runAudit(request);

    const downgrade = report.findings.find(
      (f) => f.findingType === "downgrade" && f.vendor === "claude"
    );

    expect(downgrade).toBeDefined();
    expect(downgrade!.monthlySavings).toBeGreaterThan(0);
    expect(downgrade!.annualSavings).toBe(downgrade!.monthlySavings * 12);
    expect(["high", "medium"]).toContain(downgrade!.impactLevel);
  });

  it("does not flag Claude Team when team meets the minimum seat threshold", () => {
    const request: AuditRequest = {
      subscriptions: [
        {
          vendor: "claude",
          planId: "claude-team",
          monthlyBill: 150,
          seatCount: 5,
        },
      ],
      headcount: 5,
      primaryWorkflow: "writing",
    };

    const report = runAudit(request);

    const downgrade = report.findings.find(
      (f) => f.findingType === "downgrade" && f.vendor === "claude"
    );

    expect(downgrade).toBeUndefined();
  });

  it("flags GitHub Copilot Business for a solo developer", () => {
    const request: AuditRequest = {
      subscriptions: [
        {
          vendor: "github-copilot",
          planId: "copilot-business",
          monthlyBill: 19,
          seatCount: 1,
        },
      ],
      headcount: 1,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);

    const downgrade = report.findings.find(
      (f) => f.vendor === "github-copilot" && f.findingType === "downgrade"
    );

    expect(downgrade).toBeDefined();
    // Business ($19) → Individual ($10) = $9 savings
    expect(downgrade!.monthlySavings).toBe(9);
  });
});

// ─── Suite 2: Overlapping Subscriptions ──────────────────────────────────────

describe("Overlapping Subscriptions", () => {
  it("detects Cursor + GitHub Copilot overlap", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "cursor", planId: "cursor-pro", monthlyBill: 40, seatCount: 2 },
        { vendor: "github-copilot", planId: "copilot-individual", monthlyBill: 20, seatCount: 2 },
      ],
      headcount: 2,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);

    const consolidation = report.findings.find(
      (f) => f.findingType === "consolidate"
    );

    expect(consolidation).toBeDefined();
    expect(consolidation!.monthlySavings).toBeGreaterThan(0);
  });

  it("detects Claude + ChatGPT overlap and recommends canceling the pricier one", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "claude", planId: "claude-pro", monthlyBill: 20, seatCount: 1 },
        { vendor: "chatgpt", planId: "chatgpt-plus", monthlyBill: 20, seatCount: 1 },
      ],
      headcount: 3,
      primaryWorkflow: "writing",
    };

    const report = runAudit(request);

    const consolidation = report.findings.find(
      (f) => f.findingType === "consolidate"
    );

    expect(consolidation).toBeDefined();
    expect(consolidation!.monthlySavings).toBe(20);
  });

  it("detects Anthropic API + OpenAI API overlap", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "anthropic-api", planId: "anthropic-api-payg", monthlyBill: 300, seatCount: 1 },
        { vendor: "openai-api", planId: "openai-api-payg", monthlyBill: 400, seatCount: 1 },
      ],
      headcount: 5,
      primaryWorkflow: "data",
    };

    const report = runAudit(request);

    const consolidation = report.findings.find(
      (f) => f.findingType === "consolidate"
    );

    expect(consolidation).toBeDefined();
  });
});

// ─── Suite 3: Optimized Spend Detection ──────────────────────────────────────

describe("Optimized Spend Detection", () => {
  it("returns no critical findings for a well-optimized single subscription", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "cursor", planId: "cursor-pro", monthlyBill: 20, seatCount: 1 },
      ],
      headcount: 1,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);

    const criticalFindings = report.findings.filter(
      (f) => f.impactLevel === "critical" || f.impactLevel === "high"
    );

    expect(criticalFindings).toHaveLength(0);
    expect(report.healthScore).toBeGreaterThan(70);
  });

  it("keeps savings ratio between 0 and 100", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "claude", planId: "claude-team", monthlyBill: 60, seatCount: 2 },
      ],
      headcount: 2,
      primaryWorkflow: "writing",
    };

    const report = runAudit(request);

    expect(report.savingsRatio).toBeGreaterThanOrEqual(0);
    expect(report.savingsRatio).toBeLessThanOrEqual(100);
    expect(report.totalMonthlySavings).toBeLessThanOrEqual(report.totalCurrentSpend);
  });

  it("produces no downgrade finding for an individual plan (already the floor)", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "github-copilot", planId: "copilot-individual", monthlyBill: 10, seatCount: 1 },
      ],
      headcount: 1,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);

    const downgrade = report.findings.find(
      (f) => f.findingType === "downgrade" && f.vendor === "github-copilot"
    );

    expect(downgrade).toBeUndefined();
  });
});

// ─── Suite 4: Enterprise Overkill ────────────────────────────────────────────

describe("Enterprise Overkill Detection", () => {
  it("flags ChatGPT Enterprise for a 5-person team", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "chatgpt", planId: "chatgpt-enterprise", monthlyBill: 300, seatCount: 5 },
      ],
      headcount: 5,
      primaryWorkflow: "writing",
    };

    const report = runAudit(request);

    const enterpriseFinding = report.findings.find(
      (f) => f.vendor === "chatgpt" && f.findingType === "downgrade"
    );

    expect(enterpriseFinding).toBeDefined();
    expect(enterpriseFinding!.impactLevel).toBe("high");
    expect(enterpriseFinding!.monthlySavings).toBeGreaterThan(0);
  });

  it("does not flag Enterprise for a 25-person team", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "chatgpt", planId: "chatgpt-enterprise", monthlyBill: 1200, seatCount: 20 },
      ],
      headcount: 25,
      primaryWorkflow: "mixed",
    };

    const report = runAudit(request);

    const enterpriseFinding = report.findings.find(
      (f) => f.vendor === "chatgpt" && f.findingType === "downgrade"
    );

    expect(enterpriseFinding).toBeUndefined();
  });
});

// ─── Suite 5: Annual Savings Calculations ────────────────────────────────────

describe("Annual Savings Calculations", () => {
  it("annual savings always equals monthly savings × 12", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "cursor", planId: "cursor-business", monthlyBill: 80, seatCount: 2 },
        { vendor: "github-copilot", planId: "copilot-individual", monthlyBill: 20, seatCount: 2 },
      ],
      headcount: 2,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);

    expect(report.totalAnnualSavings).toBe(report.totalMonthlySavings * 12);
  });

  it("total annual savings never exceeds total annual spend", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "claude", planId: "claude-enterprise", monthlyBill: 120, seatCount: 2 },
        { vendor: "chatgpt", planId: "chatgpt-enterprise", monthlyBill: 120, seatCount: 2 },
        { vendor: "anthropic-api", planId: "anthropic-api-payg", monthlyBill: 500, seatCount: 1 },
      ],
      headcount: 3,
      primaryWorkflow: "mixed",
    };

    const report = runAudit(request);

    const totalAnnualSpend = report.totalCurrentSpend * 12;
    expect(report.totalAnnualSavings).toBeLessThanOrEqual(totalAnnualSpend);
    expect(report.totalMonthlySavings).toBeLessThanOrEqual(report.totalCurrentSpend);
  });

  it("each individual finding has annualSavings = monthlySavings × 12", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "claude", planId: "claude-team", monthlyBill: 90, seatCount: 3 },
      ],
      headcount: 3,
      primaryWorkflow: "writing",
    };

    const report = runAudit(request);

    for (const finding of report.findings) {
      expect(finding.annualSavings).toBe(finding.monthlySavings * 12);
    }
  });
});

// ─── Suite 6: Fallback Narrative ─────────────────────────────────────────────

describe("Fallback Narrative Generation", () => {
  it("returns a non-empty string for any report", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "cursor", planId: "cursor-pro", monthlyBill: 20, seatCount: 1 },
      ],
      headcount: 1,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);
    const narrative = buildFallbackNarrative(report);

    expect(narrative).toBeTruthy();
    expect(typeof narrative).toBe("string");
    expect(narrative.length).toBeGreaterThan(50);
  });

  it("includes dollar amounts when significant savings are found", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "claude", planId: "claude-enterprise", monthlyBill: 600, seatCount: 10 },
        { vendor: "chatgpt", planId: "chatgpt-enterprise", monthlyBill: 600, seatCount: 10 },
      ],
      headcount: 10,
      primaryWorkflow: "writing",
    };

    const report = runAudit(request);
    const narrative = buildFallbackNarrative(report);

    expect(narrative).toContain("$");
    expect(narrative.length).toBeGreaterThan(100);
  });
});

// ─── Suite 7: Edge Cases ──────────────────────────────────────────────────────

describe("Edge Cases", () => {
  it("handles an empty subscriptions array without throwing", () => {
    const request: AuditRequest = {
      subscriptions: [],
      headcount: 5,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);

    expect(report.totalCurrentSpend).toBe(0);
    expect(report.totalMonthlySavings).toBe(0);
    expect(report.findings).toHaveLength(0);
    expect(report.healthScore).toBe(100);
  });

  it("handles a zero-cost subscription without producing false findings", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "github-copilot", planId: "copilot-free", monthlyBill: 0, seatCount: 1 },
      ],
      headcount: 1,
      primaryWorkflow: "coding",
    };

    const report = runAudit(request);

    expect(report.totalCurrentSpend).toBe(0);
    expect(report.totalMonthlySavings).toBe(0);
  });

  it("generates a unique reportId on every invocation", () => {
    const request: AuditRequest = {
      subscriptions: [
        { vendor: "cursor", planId: "cursor-pro", monthlyBill: 20, seatCount: 1 },
      ],
      headcount: 1,
      primaryWorkflow: "coding",
    };

    const reportA = runAudit(request);
    const reportB = runAudit(request);

    expect(reportA.reportId).not.toBe(reportB.reportId);
  });
});
