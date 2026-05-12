"use client";

import React from "react";
import { motion } from "framer-motion";
import { Shield, Lock, Database, RefreshCw } from "lucide-react";

const TRUST_ITEMS = [
  {
    icon: Shield,
    title: "No account required",
    description: "Run your audit without signing up. We only ask for email if you want results delivered.",
  },
  {
    icon: Lock,
    title: "Data stays private",
    description: "Audit data is stored to generate shareable URLs. We never sell or share your information.",
  },
  {
    icon: Database,
    title: "Verified pricing data",
    description: "Every price comes from official vendor pages with source URLs and verification dates.",
  },
  {
    icon: RefreshCw,
    title: "Updated regularly",
    description: "Pricing is re-verified monthly. If a price changes, we update the engine within days.",
  },
];

export function TrustIndicators() {
  return (
    <section
      className="py-16 bg-muted/20 border-y border-border/50"
      aria-labelledby="trust-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.p
          id="trust-heading"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-xs font-medium text-muted-foreground uppercase tracking-wider mb-8"
        >
          Built with trust in mind
        </motion.p>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          role="list"
          aria-label="Trust indicators"
        >
          {TRUST_ITEMS.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-3"
              role="listitem"
            >
              <div
                className="w-8 h-8 rounded-lg bg-brand-500/10 flex items-center justify-center shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <item.icon className="w-4 h-4 text-brand-400" />
              </div>
              <div>
                <p className="text-sm font-medium mb-1">{item.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
