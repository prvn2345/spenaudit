"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useForm, FormProvider, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, ArrowRight, Zap, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SubscriptionRow } from "./tool-card";
import { useSpendAuditStore } from "@/store/audit-store";
import { runAudit, buildFallbackNarrative } from "@/lib/audit-engine";
import type { WorkflowCategory, AiVendor } from "@/types/audit";

// ─── Validation Schema ────────────────────────────────────────────────────────

const subscriptionSchema = z.object({
  vendor: z.string().min(1, "Please select a tool"),
  planId: z.string().min(1, "Please select a plan"),
  seatCount: z
    .number({ error: "Must be a number" })
    .int("Must be a whole number")
    .min(1, "At least 1 seat")
    .max(10000, "Maximum 10,000 seats"),
  monthlyBill: z
    .number({ error: "Must be a number" })
    .min(0, "Cannot be negative")
    .max(1000000, "That seems too high — double check"),
});

const auditFormSchema = z.object({
  subscriptions: z
    .array(subscriptionSchema)
    .min(1, "Add at least one AI tool")
    .max(9, "Maximum 9 tools"),
  headcount: z
    .number({ error: "Must be a number" })
    .int("Must be a whole number")
    .min(1, "At least 1 person")
    .max(100000, "Maximum 100,000"),
  primaryWorkflow: z.enum(["coding", "writing", "data", "research", "mixed"]),
});

type AuditFormValues = z.infer<typeof auditFormSchema>;

const WORKFLOW_OPTIONS: {
  value: WorkflowCategory;
  label: string;
  description: string;
}[] = [
  { value: "coding", label: "Coding", description: "IDE assistants, code review" },
  { value: "writing", label: "Writing", description: "Docs, content, emails" },
  { value: "data", label: "Data", description: "Analysis, SQL, notebooks" },
  { value: "research", label: "Research", description: "Summarization, Q&A" },
  { value: "mixed", label: "Mixed", description: "Multiple use cases" },
];

// ─── Component ────────────────────────────────────────────────────────────────

export function AuditForm() {
  const router = useRouter();
  const {
    draftRequest,
    submitting,
    setSubmitting,
    storeReport,
    storeNarrative,
    setNarrativeLoading,
    setHeadcount,
    setPrimaryWorkflow,
  } = useSpendAuditStore();

  const methods = useForm<AuditFormValues>({
    resolver: zodResolver(auditFormSchema),
    defaultValues: {
      subscriptions:
        draftRequest.subscriptions.length > 0
          ? draftRequest.subscriptions
          : [{ vendor: "", planId: "", seatCount: 1, monthlyBill: 0 }],
      headcount: draftRequest.headcount,
      primaryWorkflow: draftRequest.primaryWorkflow,
    },
    mode: "onBlur",
  });

  const { fields, append, remove } = useFieldArray({
    control: methods.control,
    name: "subscriptions",
  });

  // Keep store in sync with form changes
  useEffect(() => {
    const subscription = methods.watch((values) => {
      if (values.headcount) setHeadcount(values.headcount);
      if (values.primaryWorkflow)
        setPrimaryWorkflow(values.primaryWorkflow as WorkflowCategory);
    });
    return () => subscription.unsubscribe();
  }, [methods, setHeadcount, setPrimaryWorkflow]);

  const handleSubmit = async (values: AuditFormValues) => {
    setSubmitting(true);

    try {
      const request = {
        subscriptions: values.subscriptions.map((s) => ({
          vendor: s.vendor as AiVendor,
          planId: s.planId,
          seatCount: s.seatCount,
          monthlyBill: s.monthlyBill,
        })),
        headcount: values.headcount,
        primaryWorkflow: values.primaryWorkflow as WorkflowCategory,
      };

      const report = runAudit(request);
      storeReport(report);

      // Persist to DB (non-blocking)
      let reportId = report.reportId;
      try {
        const saveRes = await fetch("/api/audit/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reportPayload: report }),
        });
        if (saveRes.ok) {
          const saved = await saveRes.json();
          reportId = saved?.payload?.id ?? report.reportId;
        }
      } catch {
        // Non-critical
      }

      // Fetch AI narrative in background
      setNarrativeLoading(true);
      fetch("/api/audit/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report, reportId }),
      })
        .then((r) => r.json())
        .then((data) => {
          storeNarrative(data.narrative, data.generatedByAi ?? false);
        })
        .catch(() => {
          storeNarrative(buildFallbackNarrative(report), false);
        })
        .finally(() => setNarrativeLoading(false));

      router.push(`/results/${reportId}`);
    } catch (err) {
      console.error("Form submission error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const addRow = () => {
    if (fields.length < 9) {
      append({ vendor: "", planId: "", seatCount: 1, monthlyBill: 0 });
    }
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        noValidate
        aria-label="AI spend audit form"
      >
        <div className="space-y-8">
          {/* Subscriptions section */}
          <section aria-labelledby="subscriptions-heading">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2
                  id="subscriptions-heading"
                  className="text-lg font-semibold flex items-center gap-2"
                >
                  <Zap
                    className="w-5 h-5 text-brand-400"
                    aria-hidden="true"
                  />
                  Your AI subscriptions
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Add every AI tool your team pays for
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {fields.length}/9
              </span>
            </div>

            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {fields.map((field, index) => (
                  <SubscriptionRow
                    key={field.id}
                    rowIndex={index}
                    onDelete={() => remove(index)}
                    deletable={fields.length > 1}
                  />
                ))}
              </AnimatePresence>
            </div>

            {methods.formState.errors.subscriptions?.root && (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {methods.formState.errors.subscriptions.root.message}
              </p>
            )}

            {fields.length < 9 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addRow}
                className="mt-3 w-full border-dashed"
                aria-label="Add another subscription"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add another tool
              </Button>
            )}
          </section>

          {/* Team context section */}
          <section
            className="p-5 rounded-xl border border-border bg-card"
            aria-labelledby="team-context-heading"
          >
            <h2
              id="team-context-heading"
              className="text-lg font-semibold flex items-center gap-2 mb-4"
            >
              <Users className="w-5 h-5 text-brand-400" aria-hidden="true" />
              Team context
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="headcount" className="mb-1.5 block">
                  Total team size{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="headcount"
                  type="number"
                  min={1}
                  placeholder="10"
                  hasError={!!methods.formState.errors.headcount}
                  aria-describedby="headcount-hint"
                  {...methods.register("headcount", { valueAsNumber: true })}
                />
                <p id="headcount-hint" className="mt-1 text-xs text-muted-foreground">
                  Everyone who might use AI tools
                </p>
                {methods.formState.errors.headcount && (
                  <p className="mt-1 text-xs text-destructive" role="alert">
                    {methods.formState.errors.headcount.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="primaryWorkflow" className="mb-1.5 block">
                  Primary use case{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Select
                  value={methods.watch("primaryWorkflow")}
                  onValueChange={(v) =>
                    methods.setValue(
                      "primaryWorkflow",
                      v as WorkflowCategory,
                      { shouldValidate: true }
                    )
                  }
                >
                  <SelectTrigger id="primaryWorkflow">
                    <SelectValue placeholder="Select use case..." />
                  </SelectTrigger>
                  <SelectContent>
                    {WORKFLOW_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        <span className="flex flex-col">
                          <span>{opt.label}</span>
                          <span className="text-xs text-muted-foreground">
                            {opt.description}
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          {/* Submit */}
          <Button
            type="submit"
            variant="gradient"
            size="lg"
            loading={submitting}
            className="w-full"
          >
            {submitting ? (
              "Analyzing your spend..."
            ) : (
              <>
                Run my audit
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Free · No account required · Results in seconds
          </p>
        </div>
      </form>
    </FormProvider>
  );
}
