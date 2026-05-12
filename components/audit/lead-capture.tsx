"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, CheckCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSpendAuditStore } from "@/store/audit-store";
import type { AuditReport } from "@/types/audit";
import { usd } from "@/lib/utils";

const contactSchema = z.object({
  emailAddress: z.string().email("Please enter a valid email address"),
  organization: z.string().optional(),
  jobTitle: z.string().optional(),
  // Honeypot — must remain empty
  website: z.string().max(0, "Bot detected").optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

interface ContactCaptureProps {
  report: AuditReport;
  reportId: string;
}

export function ContactCapture({ report, reportId }: ContactCaptureProps) {
  const { contactSubmitted, markContactSubmitted } = useSpendAuditStore();
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const highSavings = report.totalMonthlySavings >= 500;

  const onSubmit = async (values: ContactFormValues) => {
    // Honeypot check
    if (values.website) return;

    setSaving(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/leads/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emailAddress: values.emailAddress,
          organization: values.organization,
          jobTitle: values.jobTitle,
          reportId,
          monthlySavings: report.totalMonthlySavings,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.errorMessage ?? "Failed to submit");
      }

      markContactSubmitted(values.emailAddress);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (contactSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="p-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-center"
        role="status"
        aria-live="polite"
      >
        <CheckCircle
          className="w-10 h-10 text-emerald-400 mx-auto mb-3"
          aria-hidden="true"
        />
        <h3 className="font-semibold mb-1">Audit sent to your inbox</h3>
        <p className="text-sm text-muted-foreground">
          Check your email for your full audit report.
          {highSavings &&
            " Our team will also reach out about Credex credits that could offset your AI costs."}
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45 }}
      className={`p-6 rounded-xl border ${
        highSavings
          ? "border-brand-500/30 bg-brand-500/5"
          : "border-border bg-card"
      }`}
    >
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-lg bg-brand-500/10 flex items-center justify-center shrink-0">
          {highSavings ? (
            <Zap className="w-5 h-5 text-brand-400" aria-hidden="true" />
          ) : (
            <Mail className="w-5 h-5 text-brand-400" aria-hidden="true" />
          )}
        </div>
        <div>
          <h3 className="font-semibold">
            {highSavings
              ? `Get your ${usd(report.totalMonthlySavings)}/month savings plan`
              : "Get your audit by email"}
          </h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            {highSavings
              ? "We'll send your full audit + connect you with Credex for startup AI credits."
              : "We'll send a copy of your audit results to your inbox."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-label="Contact capture form"
      >
        {/* Honeypot — hidden from real users */}
        <div className="hidden" aria-hidden="true">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="contact-email" className="mb-1.5 block">
              Work email{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="contact-email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              hasError={!!errors.emailAddress}
              aria-describedby={
                errors.emailAddress ? "contact-email-error" : undefined
              }
              {...register("emailAddress")}
            />
            {errors.emailAddress && (
              <p
                id="contact-email-error"
                className="mt-1 text-xs text-destructive"
                role="alert"
              >
                {errors.emailAddress.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="contact-org" className="mb-1.5 block">
                Company{" "}
                <span className="text-muted-foreground text-xs">(optional)</span>
              </Label>
              <Input
                id="contact-org"
                type="text"
                placeholder="Acme Inc."
                autoComplete="organization"
                {...register("organization")}
              />
            </div>
            <div>
              <Label htmlFor="contact-title" className="mb-1.5 block">
                Role{" "}
                <span className="text-muted-foreground text-xs">(optional)</span>
              </Label>
              <Input
                id="contact-title"
                type="text"
                placeholder="CTO, Founder..."
                autoComplete="organization-title"
                {...register("jobTitle")}
              />
            </div>
          </div>

          {submitError && (
            <p className="text-sm text-destructive" role="alert">
              {submitError}
            </p>
          )}

          <Button
            type="submit"
            variant={highSavings ? "gradient" : "default"}
            size="sm"
            loading={saving}
            className="w-full"
          >
            {saving
              ? "Sending..."
              : highSavings
              ? "Send my savings plan"
              : "Send audit to email"}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            No spam. Unsubscribe anytime.
          </p>
        </div>
      </form>
    </motion.div>
  );
}
