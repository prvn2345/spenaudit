"use client";

import React from "react";
import { motion } from "framer-motion";
import { ClipboardList, Cpu, BarChart3, ArrowRight } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Enter your AI subscriptions",
    description:
      "Tell us which AI tools your team uses, what plan you're on, how much you're paying, and how many seats. Takes about 90 seconds.",
    detail: "Cursor, Copilot, Claude, ChatGPT, Gemini, and more",
  },
  {
    number: "02",
    icon: Cpu,
    title: "Our engine analyzes your spend",
    description:
      "We run your data through 6 deterministic audit rules — checking for seat waste, overlapping tools, enterprise overkill, and API inefficiencies.",
    detail: "Rules-based, not AI-generated pricing logic",
  },
  {
    number: "03",
    icon: BarChart3,
    title: "Get your personalized audit",
    description:
      "See exactly where you're overspending, with specific dollar amounts, reasoning, and a prioritized action plan. Share it with your team.",
    detail: "Shareable URL, no account required",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-24 bg-muted/30"
      aria-labelledby="how-it-works-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm font-medium text-brand-400 mb-3 uppercase tracking-wider"
          >
            How it works
          </motion.p>
          <motion.h2
            id="how-it-works-heading"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight mb-4"
          >
            From input to insight
            <br />
            in under 2 minutes
          </motion.h2>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
          {/* Connector line (desktop) */}
          <div
            className="hidden lg:block absolute top-12 left-1/3 right-1/3 h-px bg-gradient-to-r from-transparent via-border to-transparent"
            aria-hidden="true"
          />

          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
              className="relative flex flex-col items-center text-center"
            >
              {/* Step number + icon */}
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-500/20 border border-brand-500/20 flex items-center justify-center">
                  <step.icon
                    className="w-10 h-10 text-brand-400"
                    aria-hidden="true"
                  />
                </div>
                <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center text-xs font-bold text-white">
                  {index + 1}
                </div>
              </div>

              <h3 className="text-lg font-semibold mb-3">{step.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-3">
                {step.description}
              </p>
              <span className="text-xs text-brand-400/70 font-medium">
                {step.detail}
              </span>

              {/* Arrow between steps (mobile) */}
              {index < steps.length - 1 && (
                <div className="lg:hidden mt-6" aria-hidden="true">
                  <ArrowRight className="w-5 h-5 text-muted-foreground rotate-90" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
