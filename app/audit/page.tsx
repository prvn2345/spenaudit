import type { Metadata } from "next";
import Link from "next/link";
import { Zap, ArrowLeft } from "lucide-react";
import { AuditForm } from "@/components/audit/audit-form";

export const metadata: Metadata = {
  title: "Run Your AI Spend Audit",
  description:
    "Enter your AI tool subscriptions and get a detailed analysis of where you're overspending — with specific recommendations to cut costs.",
};

export default function AuditPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Simple header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-base group"
            aria-label="Back to SpendAudit home"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" aria-hidden="true" />
            </div>
            <span className="gradient-text">SpendAudit</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Go back to home page"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back
          </Link>
        </div>
      </header>

      <main id="main-content" className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            Run your AI spend audit
          </h1>
          <p className="text-muted-foreground">
            Add your AI subscriptions below. We&apos;ll analyze your spend and
            find savings opportunities in seconds.
          </p>
        </div>

        {/* Progress indicator */}
        <div
          className="flex items-center gap-2 mb-8 text-xs text-muted-foreground"
          aria-label="Audit steps"
        >
          <div className="flex items-center gap-1.5">
            <div
              className="w-5 h-5 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold"
              aria-current="step"
            >
              1
            </div>
            <span className="font-medium text-foreground">Enter tools</span>
          </div>
          <div className="flex-1 h-px bg-border" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full border border-border flex items-center justify-center text-xs">
              2
            </div>
            <span>Get results</span>
          </div>
          <div className="flex-1 h-px bg-border" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 rounded-full border border-border flex items-center justify-center text-xs">
              3
            </div>
            <span>Take action</span>
          </div>
        </div>

        <AuditForm />
      </main>
    </div>
  );
}
