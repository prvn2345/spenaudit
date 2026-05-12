"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  TrendingDown,
  AlertTriangle,
  Info,
  Zap,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VENDOR_CATALOG, VENDOR_EMOJI } from "@/config/pricing";
import type { AuditFinding } from "@/types/audit";
import { usd } from "@/lib/utils";
import { cx } from "@/lib/utils";

interface FindingCardProps {
  finding: AuditFinding;
  position: number;
}

const IMPACT_DISPLAY = {
  critical: {
    badgeVariant: "danger" as const,
    label: "Critical",
    Icon: AlertTriangle,
    borderClass: "border-rose-500/30",
    bgClass: "bg-rose-500/5",
  },
  high: {
    badgeVariant: "danger" as const,
    label: "High impact",
    Icon: TrendingDown,
    borderClass: "border-rose-500/20",
    bgClass: "bg-rose-500/5",
  },
  medium: {
    badgeVariant: "warning" as const,
    label: "Medium impact",
    Icon: AlertTriangle,
    borderClass: "border-amber-500/20",
    bgClass: "bg-amber-500/5",
  },
  low: {
    badgeVariant: "info" as const,
    label: "Low impact",
    Icon: Info,
    borderClass: "border-brand-500/20",
    bgClass: "bg-brand-500/5",
  },
  info: {
    badgeVariant: "secondary" as const,
    label: "Info",
    Icon: Info,
    borderClass: "border-border",
    bgClass: "bg-muted/30",
  },
};

const FINDING_TYPE_LABELS: Record<string, string> = {
  downgrade: "Downgrade plan",
  consolidate: "Consolidate tools",
  cancel: "Cancel subscription",
  optimize: "Optimize usage",
  credits: "Apply for credits",
  switch: "Switch tool",
  upgrade: "Consider upgrade",
};

export function FindingCard({ finding, position }: FindingCardProps) {
  const [expanded, setExpanded] = useState(false);

  const display = IMPACT_DISPLAY[finding.impactLevel];
  const catalog = VENDOR_CATALOG[finding.vendor];
  const { Icon } = display;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: position * 0.04 }}
      className={cx(
        "rounded-xl border transition-all duration-200",
        display.borderClass,
        display.bgClass
      )}
    >
      {/* Card body */}
      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Vendor icon */}
          <div className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center shrink-0 text-lg">
            <span aria-hidden="true">{VENDOR_EMOJI[finding.vendor]}</span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <Badge variant={display.badgeVariant} className="text-xs">
                <Icon className="w-3 h-3 mr-1" aria-hidden="true" />
                {display.label}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {FINDING_TYPE_LABELS[finding.findingType] ?? finding.findingType}
              </Badge>
              {finding.credexOpportunity && (
                <Badge variant="info" className="text-xs">
                  <Zap className="w-3 h-3 mr-1" aria-hidden="true" />
                  Credex eligible
                </Badge>
              )}
            </div>

            <h3 className="font-semibold text-sm leading-snug mb-1">
              {finding.headline}
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {finding.summary}
            </p>
          </div>

          {/* Savings */}
          <div className="text-right shrink-0">
            <div className="text-lg font-bold text-emerald-500">
              -{usd(finding.monthlySavings)}
            </div>
            <div className="text-xs text-muted-foreground">/month</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              {usd(finding.annualSavings)}/yr
            </div>
          </div>
        </div>

        {/* Cost comparison */}
        <div className="mt-4 flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Current:</span>
            <span className="font-medium line-through text-muted-foreground">
              {usd(finding.currentMonthlyBill)}/mo
            </span>
          </div>
          <span className="text-muted-foreground" aria-hidden="true">
            →
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Projected:</span>
            <span className="font-medium text-emerald-500">
              {finding.projectedMonthlyBill === 0
                ? "Free"
                : `${usd(finding.projectedMonthlyBill)}/mo`}
            </span>
          </div>
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          aria-expanded={expanded}
          aria-controls={`rationale-${finding.uid}`}
        >
          {expanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              Hide reasoning
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              Why we recommend this
            </>
          )}
        </button>
      </div>

      {/* Expanded rationale */}
      {expanded && (
        <motion.div
          id={`rationale-${finding.uid}`}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.18 }}
          className="border-t border-border/50 px-5 py-4"
        >
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Reasoning
          </h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {finding.rationale}
          </p>

          {finding.ctaUrl && (
            <Button
              variant="gradient-outline"
              size="sm"
              className="mt-3"
              asChild
            >
              <a
                href={finding.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Take action for ${finding.headline} (opens in new tab)`}
              >
                Take action
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </Button>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
