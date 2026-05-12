"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Zap, TrendingDown, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

const TOOL_LOGOS = [
  { name: "Cursor", emoji: "⚡", color: "from-slate-700 to-slate-900" },
  { name: "Copilot", emoji: "🐙", color: "from-gray-700 to-gray-900" },
  { name: "Claude", emoji: "🔮", color: "from-amber-600 to-orange-700" },
  { name: "ChatGPT", emoji: "💬", color: "from-emerald-600 to-teal-700" },
  { name: "Gemini", emoji: "✨", color: "from-blue-600 to-indigo-700" },
  { name: "Windsurf", emoji: "🏄", color: "from-violet-600 to-purple-700" },
];

const STATS = [
  { value: "$847", label: "avg monthly savings found", icon: TrendingDown },
  { value: "2 min", label: "to complete your audit", icon: Zap },
  { value: "100%", label: "free, no credit card", icon: Shield },
];

export function Hero() {
  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      aria-labelledby="hero-heading"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-hero-gradient" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99,102,241,0.3), transparent)",
        }}
        aria-hidden="true"
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-sm font-medium mb-8"
          role="note"
          aria-label="Product announcement"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" aria-hidden="true" />
          Backed by Credex · Free AI spend analysis
        </motion.div>

        {/* Headline */}
        <motion.h1
          id="hero-heading"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight mb-6"
        >
          Stop overpaying for
          <br />
          <span className="gradient-text">AI tools</span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Enter your AI subscriptions. Get a detailed audit showing exactly
          where you&apos;re wasting money — and a clear plan to cut costs without
          losing productivity.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
        >
          <Button
            variant="gradient"
            size="xl"
            asChild
            className="w-full sm:w-auto"
          >
            <Link href="/audit">
              Run my free audit
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            variant="glass"
            size="xl"
            asChild
            className="w-full sm:w-auto text-white border-white/10"
          >
            <Link href="/#how-it-works">See how it works</Link>
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto mb-16"
          role="list"
          aria-label="Key statistics"
        >
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1"
              role="listitem"
            >
              <div className="flex items-center gap-2">
                <stat.icon
                  className="w-4 h-4 text-brand-400"
                  aria-hidden="true"
                />
                <span className="text-2xl font-bold text-white">
                  {stat.value}
                </span>
              </div>
              <span className="text-sm text-slate-500">{stat.label}</span>
            </div>
          ))}
        </motion.div>

        {/* Tool logos */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-3"
          aria-label="Supported AI tools"
        >
          <span className="text-xs text-slate-600 mr-2">Analyzes:</span>
          {TOOL_LOGOS.map((tool) => (
            <div
              key={tool.name}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r ${tool.color} border border-white/10 text-xs text-white/80`}
              aria-label={tool.name}
            >
              <span aria-hidden="true">{tool.emoji}</span>
              {tool.name}
            </div>
          ))}
          <div className="px-3 py-1.5 rounded-full border border-white/10 text-xs text-slate-500">
            + more
          </div>
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}
