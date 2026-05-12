"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Zap, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SavingsHero } from "@/components/audit/savings-hero";
import { FindingCard } from "@/components/audit/recommendation-card";
import { AuditNarrative } from "@/components/audit/audit-summary";
import { ContactCapture } from "@/components/audit/lead-capture";
import { ShareControls } from "@/components/audit/share-button";
import { SpendChart } from "@/components/audit/spend-chart";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { useSpendAuditStore } from "@/store/audit-store";
import type { AuditReport } from "@/types/audit";
import { VENDOR_CATALOG, VENDOR_EMOJI } from "@/config/pricing";
import { usd } from "@/lib/utils";

interface ResultsViewProps {
  reportId: string;
  serverReport: AuditReport | null;
}

export function ResultsView({ reportId, serverReport }: ResultsViewProps) {
  const { latestReport: storeReport } = useSpendAuditStore();
  const [report, setReport] = useState<AuditReport | null>(
    storeReport ?? serverReport
  );
  const [loading, setLoading] = useState(!report);

  useEffect(() => {
    if (storeReport && storeReport.reportId === reportId) {
      setReport(storeReport);
      setLoading(false);
      return;
    }
    if (serverReport) {
      setReport(serverReport);
      setLoading(false);
      return;
    }
    setLoading(false);
  }, [reportId, storeReport, serverReport]);

  if (loading) return <LoadingView />;
  if (!report) return <NotFoundView reportId={reportId} />;

  const highSavings = report.totalMonthlySavings >= 500;

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-base"
            aria-label="SpendAudit home"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            </div>
            <span className="gradient-text">SpendAudit</span>
          </Link>

          <div className="flex items-center gap-3">
            <ShareControls
              reportId={reportId}
              monthlySavings={report.totalMonthlySavings}
            />
            <Button variant="outline" size="sm" asChild>
              <Link href="/audit">
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                New audit
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Savings hero */}
        <section aria-labelledby="report-heading" className="mb-12">
          <h1 id="report-heading" className="sr-only">
            Audit Report
          </h1>
          <SavingsHero report={report} />
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main column */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI narrative */}
            <AuditNarrative />

            {/* Spend chart */}
            {report.request.subscriptions.length > 1 && (
              <ErrorBoundary>
                <SpendChart report={report} />
              </ErrorBoundary>
            )}

            {/* Findings list */}
            <section aria-labelledby="findings-heading">
              <div className="flex items-center justify-between mb-4">
                <h2 id="findings-heading" className="text-lg font-semibold">
                  {report.findings.length > 0
                    ? `${report.findings.length} recommendation${report.findings.length > 1 ? "s" : ""}`
                    : "Recommendations"}
                </h2>
                {report.findings.length > 0 && (
                  <span className="text-sm text-muted-foreground">
                    Sorted by impact
                  </span>
                )}
              </div>

              {report.findings.length === 0 ? (
                <div className="p-8 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-center">
                  <div className="text-3xl mb-3" aria-hidden="true">
                    🎉
                  </div>
                  <h3 className="font-semibold mb-2">
                    Your spend is well-optimized
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    We didn&apos;t find any significant savings opportunities.
                    Your team is already making smart choices with AI tools.
                  </p>
                </div>
              ) : (
                <div className="space-y-3" role="list" aria-label="Findings">
                  {report.findings.map((finding, index) => (
                    <div key={finding.uid} role="listitem">
                      <FindingCard finding={finding} position={index} />
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Spend breakdown table */}
            <section aria-labelledby="breakdown-heading">
              <h2 id="breakdown-heading" className="text-lg font-semibold mb-4">
                Current spend breakdown
              </h2>
              <div className="rounded-xl border border-border overflow-hidden">
                <table
                  className="w-full text-sm"
                  aria-label="AI subscription spend breakdown"
                >
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th
                        scope="col"
                        className="text-left px-4 py-3 font-medium text-muted-foreground"
                      >
                        Tool
                      </th>
                      <th
                        scope="col"
                        className="text-right px-4 py-3 font-medium text-muted-foreground"
                      >
                        Seats
                      </th>
                      <th
                        scope="col"
                        className="text-right px-4 py-3 font-medium text-muted-foreground"
                      >
                        Monthly
                      </th>
                      <th
                        scope="col"
                        className="text-right px-4 py-3 font-medium text-muted-foreground"
                      >
                        Annual
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.request.subscriptions.map((sub, i) => {
                      const catalog = VENDOR_CATALOG[sub.vendor];
                      return (
                        <tr
                          key={i}
                          className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span aria-hidden="true">
                                {VENDOR_EMOJI[sub.vendor] ?? "🔧"}
                              </span>
                              <span className="font-medium">
                                {catalog?.displayName ?? sub.vendor}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right text-muted-foreground">
                            {sub.seatCount}
                          </td>
                          <td className="px-4 py-3 text-right font-medium">
                            {usd(sub.monthlyBill)}
                          </td>
                          <td className="px-4 py-3 text-right text-muted-foreground">
                            {usd(sub.monthlyBill * 12)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="bg-muted/30 font-semibold">
                      <td className="px-4 py-3" colSpan={2}>
                        Total
                      </td>
                      <td className="px-4 py-3 text-right">
                        {usd(report.totalCurrentSpend)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {usd(report.totalCurrentSpend * 12)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact capture */}
            <ContactCapture report={report} reportId={reportId} />

            {/* Credex CTA for high savings */}
            {highSavings && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.75 }}
                className="p-5 rounded-xl border border-brand-500/30 bg-gradient-to-br from-brand-500/10 to-purple-500/10"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Zap
                    className="w-4 h-4 text-brand-400"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold">Credex can help</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                  With {usd(report.totalMonthlySavings)}/month in potential
                  savings, you likely qualify for startup AI credits through
                  Credex&apos;s partner network.
                </p>
                <Button variant="gradient" size="sm" className="w-full" asChild>
                  <a
                    href="https://credex.ai/credits"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Apply for Credex startup credits (opens in new tab)"
                  >
                    Apply for credits
                  </a>
                </Button>
              </motion.div>
            )}

            {/* Report metadata */}
            <div className="p-4 rounded-xl border border-border bg-card text-xs text-muted-foreground space-y-2">
              <div className="flex justify-between">
                <span>Report ID</span>
                <span className="font-mono">{reportId.slice(0, 8)}...</span>
              </div>
              <div className="flex justify-between">
                <span>Team size</span>
                <span>{report.request.headcount} people</span>
              </div>
              <div className="flex justify-between">
                <span>Primary workflow</span>
                <span className="capitalize">
                  {report.request.primaryWorkflow}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tools analyzed</span>
                <span>{report.request.subscriptions.length}</span>
              </div>
              <Separator className="my-1" />
              <p className="text-xs text-muted-foreground/70">
                Pricing data from official sources. Verified May 2025.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function LoadingView() {
  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center"
      aria-busy="true"
      aria-label="Loading audit report"
    >
      <div className="text-center">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center mx-auto mb-4 animate-pulse">
          <Zap className="w-6 h-6 text-white" aria-hidden="true" />
        </div>
        <p className="text-muted-foreground">Loading your audit...</p>
      </div>
    </div>
  );
}

function NotFoundView({ reportId }: { reportId: string }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center max-w-md px-4">
        <div
          className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4"
          aria-hidden="true"
        >
          <AlertCircle className="w-6 h-6 text-muted-foreground" />
        </div>
        <h1 className="text-xl font-semibold mb-2">Report not found</h1>
        <p className="text-muted-foreground text-sm mb-6">
          This audit link may have expired or the ID is incorrect. Run a new
          audit to get fresh results.
        </p>
        <Button variant="gradient" asChild>
          <Link href="/audit">
            <Zap className="w-4 h-4" aria-hidden="true" />
            Run a new audit
          </Link>
        </Button>
      </div>
    </div>
  );
}
