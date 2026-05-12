"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const FREE_FEATURES = [
  "Full AI spend audit",
  "All 9 tools analyzed",
  "6 audit rules applied",
  "Shareable result URL",
  "AI-generated summary",
  "Credex credit matching",
];

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="py-24 bg-muted/20"
      aria-labelledby="pricing-heading"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-sm font-medium text-brand-400 mb-3 uppercase tracking-wider"
        >
          Pricing
        </motion.p>
        <motion.h2
          id="pricing-heading"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-3xl sm:text-4xl font-bold tracking-tight mb-4"
        >
          Free. No catch.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-muted-foreground mb-12"
        >
          SpendAudit is completely free. We make money when teams use Credex
          for startup AI credits — but that&apos;s entirely optional.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="max-w-sm mx-auto p-8 rounded-2xl border border-brand-500/30 bg-gradient-to-b from-brand-500/5 to-transparent"
        >
          <div className="text-5xl font-bold mb-1">$0</div>
          <div className="text-muted-foreground text-sm mb-6">
            forever, no credit card
          </div>

          <ul className="space-y-3 mb-8 text-left" role="list" aria-label="Free plan features">
            {FREE_FEATURES.map((feature) => (
              <li key={feature} className="flex items-center gap-3 text-sm" role="listitem">
                <Check
                  className="w-4 h-4 text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                {feature}
              </li>
            ))}
          </ul>

          <Button variant="gradient" size="lg" className="w-full" asChild>
            <Link href="/audit">
              <Zap className="w-4 h-4" aria-hidden="true" />
              Start my free audit
            </Link>
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-xs text-muted-foreground"
        >
          Powered by{" "}
          <a
            href="https://credex.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-400 hover:underline"
          >
            Credex
          </a>{" "}
          — startup AI infrastructure credits
        </motion.p>
      </div>
    </section>
  );
}
