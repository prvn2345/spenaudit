"use client";

import React from "react";
import { motion } from "framer-motion";
import { TrendingDown, Calendar, Percent, Award } from "lucide-react";
import { useAnimatedCounter } from "@/hooks/use-animated-counter";
import { usd } from "@/lib/utils";
import type { AuditReport } from "@/types/audit";
import { cx } from "@/lib/utils";

interface SavingsHeroProps {
  report: AuditReport;
}

function CountUp({
  value,
  prefix = "",
  suffix = "",
  delayMs = 0,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  delayMs?: number;
}) {
  const animated = useAnimatedCounter({
    target: value,
    durationMs: 1800,
    startDelayMs: delayMs,
  });
  return (
    <span>
      {prefix}
      {animated.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function SavingsHero({ report }: SavingsHeroProps) {
  const isAlreadyOptimized = report.totalMonthlySavings < 100;
  const isMajorOpportunity = report.totalMonthlySavings >= 500;

  const statCards = [
    {
      icon: TrendingDown,
      label: "Monthly savings",
      value: report.totalMonthlySavings,
      prefix: "$",
      colorClass: "text-emerald-400",
      bgClass: "bg-emerald-500/10",
      delayMs: 0,
    },
    {
      icon: Calendar,
      label: "Annual savings",
      value: report.totalAnnualSavings,
      prefix: "$",
      colorClass: "text-brand-400",
      bgClass: "bg-brand-500/10",
      delayMs: 200,
    },
    {
      icon: Percent,
      label: "Waste reduction",
      value: report.savingsRatio,
      suffix: "%",
      colorClass: "text-purple-400",
      bgClass: "bg-purple-500/10",
      delayMs: 400,
    },
    {
      icon: Award,
      label: "Optimization score",
      value: report.healthScore,
      suffix: "/100",
      colorClass: "text-amber-400",
      bgClass: "bg-amber-500/10",
      delayMs: 600,
    },
  ];

  return (
    <div className="text-center">
      {/* Primary savings display */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45 }}
        className="mb-8"
      >
        {isAlreadyOptimized ? (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-4">
            <Award className="w-4 h-4" aria-hidden="true" />
            Your spend is already well-optimized
          </div>
        ) : (
          <div
            className={cx(
              "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4",
              isMajorOpportunity
                ? "bg-rose-500/10 border border-rose-500/20 text-rose-400"
                : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
            )}
          >
            <TrendingDown className="w-4 h-4" aria-hidden="true" />
            {isMajorOpportunity
              ? "Significant savings opportunity found"
              : "Some savings opportunities found"}
          </div>
        )}

        <div className="text-6xl sm:text-7xl md:text-8xl font-bold tracking-tight mb-2">
          <span className="gradient-text-green" aria-live="polite">
            <CountUp value={report.totalMonthlySavings} prefix="$" />
          </span>
        </div>
        <p className="text-xl text-muted-foreground">potential monthly savings</p>
        <p className="text-sm text-muted-foreground mt-1">
          {usd(report.totalAnnualSavings)} per year · {report.savingsRatio}% of
          current spend
        </p>
      </motion.div>

      {/* Stat cards */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        role="list"
        aria-label="Audit summary statistics"
      >
        {statCards.map((card) => (
          <div
            key={card.label}
            className="p-4 rounded-xl border border-border bg-card text-center"
            role="listitem"
          >
            <div
              className={`w-8 h-8 rounded-lg ${card.bgClass} flex items-center justify-center mx-auto mb-2`}
              aria-hidden="true"
            >
              <card.icon className={`w-4 h-4 ${card.colorClass}`} />
            </div>
            <div
              className={`text-2xl font-bold ${card.colorClass} tabular-nums`}
              aria-label={`${card.label}: ${card.prefix ?? ""}${card.value}${card.suffix ?? ""}`}
            >
              <CountUp
                value={card.value}
                prefix={card.prefix}
                suffix={card.suffix}
                delayMs={card.delayMs}
              />
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {card.label}
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  );
}
