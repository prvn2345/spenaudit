"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSpendAuditStore } from "@/store/audit-store";
import { runAudit, buildFallbackNarrative } from "@/lib/audit-engine";
import type { AuditRequest } from "@/types/audit";

/**
 * Orchestrates the full audit submission flow:
 * 1. Run the deterministic audit engine (synchronous, <5ms)
 * 2. Persist the report to Supabase (non-blocking)
 * 3. Fetch an AI narrative in the background (graceful fallback)
 * 4. Navigate to the results page
 */
export function useAuditSubmission() {
  const router = useRouter();
  const {
    draftRequest,
    latestReport,
    reportNarrative,
    narrativeLoading,
    narrativeIsAiGenerated,
    submitting,
    setSubmitting,
    storeReport,
    storeNarrative,
    setNarrativeLoading,
  } = useSpendAuditStore();

  const submitAudit = useCallback(
    async (overrideRequest?: AuditRequest) => {
      const request = overrideRequest ?? draftRequest;
      if (request.subscriptions.length === 0) return;

      setSubmitting(true);

      try {
        // Step 1: Run the deterministic engine
        const report = runAudit(request);
        storeReport(report);

        // Step 2: Persist to database (non-blocking — failure is acceptable)
        let persistedId = report.reportId;
        try {
          const saveResponse = await fetch("/api/audit/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reportPayload: report }),
          });
          if (saveResponse.ok) {
            const saved = await saveResponse.json();
            persistedId = saved?.payload?.id ?? report.reportId;
          }
        } catch {
          // Non-critical — continue with local ID
        }

        // Step 3: Fetch AI narrative in background
        setNarrativeLoading(true);
        fetch("/api/audit/summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ report, reportId: persistedId }),
        })
          .then((r) => r.json())
          .then((data) => {
            storeNarrative(data.narrative, data.generatedByAi ?? false);
          })
          .catch(() => {
            storeNarrative(buildFallbackNarrative(report), false);
          })
          .finally(() => setNarrativeLoading(false));

        // Step 4: Navigate to results
        router.push(`/results/${persistedId}`);
      } catch (err) {
        console.error("Audit submission failed:", err);
        // Fallback: still show results with local data
        const report = runAudit(draftRequest);
        storeReport(report);
        storeNarrative(buildFallbackNarrative(report), false);
        router.push(`/results/${report.reportId}`);
      } finally {
        setSubmitting(false);
      }
    },
    [
      draftRequest,
      router,
      setSubmitting,
      storeReport,
      storeNarrative,
      setNarrativeLoading,
    ]
  );

  return {
    draftRequest,
    latestReport,
    reportNarrative,
    narrativeLoading,
    narrativeIsAiGenerated,
    submitting,
    submitAudit,
  };
}
