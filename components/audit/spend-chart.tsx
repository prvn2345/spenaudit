"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { VENDOR_CATALOG } from "@/config/pricing";
import type { AuditReport } from "@/types/audit";
import { usd } from "@/lib/utils";

interface SpendComparisonProps {
  report: AuditReport;
}

interface ChartRow {
  vendorName: string;
  currentBill: number;
  projectedBill: number;
  savings: number;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm">
      <p className="font-medium mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.color }}
            aria-hidden="true"
          />
          <span className="text-muted-foreground capitalize">{entry.name}:</span>
          <span className="font-medium">{usd(entry.value)}/mo</span>
        </div>
      ))}
    </div>
  );
}

export function SpendChart({ report }: SpendComparisonProps) {
  const chartData: ChartRow[] = report.request.subscriptions.map((sub) => {
    const catalog = VENDOR_CATALOG[sub.vendor];
    const vendorFindings = report.findings.filter(
      (f) => f.vendor === sub.vendor
    );
    const totalSavings = vendorFindings.reduce(
      (acc, f) => acc + f.monthlySavings,
      0
    );
    const projected = Math.max(0, sub.monthlyBill - totalSavings);

    return {
      vendorName: catalog?.displayName ?? sub.vendor,
      currentBill: sub.monthlyBill,
      projectedBill: projected,
      savings: totalSavings,
    };
  });

  if (chartData.length === 0) return null;

  return (
    <div
      className="p-5 rounded-xl border border-border bg-card"
      aria-label="Spend comparison chart"
    >
      <h3 className="text-sm font-semibold mb-4">
        Current vs. optimized spend
      </h3>
      <div
        className="h-48"
        role="img"
        aria-label="Bar chart comparing current and optimized monthly spend per tool"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
            barGap={4}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
              vertical={false}
            />
            <XAxis
              dataKey="vendorName"
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar
              dataKey="currentBill"
              name="current"
              fill="#6366f1"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
            <Bar
              dataKey="projectedBill"
              name="optimized"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div
            className="w-2.5 h-2.5 rounded-sm bg-brand-500"
            aria-hidden="true"
          />
          Current
        </div>
        <div className="flex items-center gap-1.5">
          <div
            className="w-2.5 h-2.5 rounded-sm bg-emerald-500"
            aria-hidden="true"
          />
          Optimized
        </div>
      </div>
    </div>
  );
}
