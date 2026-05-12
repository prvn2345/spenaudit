"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useSpendAuditStore } from "@/store/audit-store";

export function AuditNarrative() {
  const { reportNarrative, narrativeLoading, narrativeIsAiGenerated } =
    useSpendAuditStore();

  if (narrativeLoading) {
    return (
      <div
        className="p-5 rounded-xl border border-border bg-card"
        aria-busy="true"
        aria-label="Generating audit narrative"
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles
            className="w-4 h-4 text-brand-400 animate-pulse"
            aria-hidden="true"
          />
          <span className="text-sm font-medium">Generating your summary...</span>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      </div>
    );
  }

  if (!reportNarrative) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="p-5 rounded-xl border border-brand-500/20 bg-brand-500/5"
    >
      <div className="flex items-center gap-2 mb-3">
        {narrativeIsAiGenerated ? (
          <>
            <Sparkles
              className="w-4 h-4 text-brand-400"
              aria-hidden="true"
            />
            <span className="text-sm font-medium">AI-generated summary</span>
            <span className="text-xs text-muted-foreground ml-auto">
              Powered by Claude
            </span>
          </>
        ) : (
          <>
            <FileText
              className="w-4 h-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="text-sm font-medium">Audit summary</span>
          </>
        )}
      </div>
      <p
        className="text-sm text-muted-foreground leading-relaxed"
        aria-label="Audit narrative"
      >
        {reportNarrative}
      </p>
    </motion.div>
  );
}
