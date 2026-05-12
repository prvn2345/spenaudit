"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Search,
  TrendingDown,
  Lightbulb,
  Share2,
  Shield,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Comprehensive tool analysis",
    description:
      "We analyze 9 major AI tools including Cursor, GitHub Copilot, Claude, ChatGPT, Gemini, and more — checking every plan tier against your actual usage.",
    color: "text-brand-400",
    bg: "bg-brand-500/10",
  },
  {
    icon: TrendingDown,
    title: "Deterministic savings engine",
    description:
      "No AI guesswork. Our rules-based engine uses verified pricing data to calculate exact savings from downgrades, consolidations, and plan switches.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Lightbulb,
    title: "Actionable recommendations",
    description:
      "Every recommendation comes with plain-English reasoning, specific dollar amounts, and direct links to take action — not vague suggestions.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    icon: Zap,
    title: "AI-generated summary",
    description:
      "Get a personalized 100-word audit summary powered by Claude or GPT-4, with graceful fallback if the API is unavailable.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    icon: Share2,
    title: "Shareable audit URLs",
    description:
      "Every audit gets a unique public URL with Open Graph tags for clean sharing on Slack, email, or social — without exposing personal details.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    icon: Shield,
    title: "Credex credit matching",
    description:
      "Automatically identifies where startup AI credits from Credex's partner network could offset your spend — often covering months of usage.",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function Features() {
  return (
    <section
      id="features"
      className="py-24 bg-background"
      aria-labelledby="features-heading"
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
            What you get
          </motion.p>
          <motion.h2
            id="features-heading"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight mb-4"
          >
            Everything you need to right-size
            <br />
            your AI spend
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground max-w-xl mx-auto"
          >
            Built for engineering teams and startup founders who want real
            answers, not another dashboard to ignore.
          </motion.p>
        </div>

        {/* Feature grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          role="list"
          aria-label="Platform features"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={itemVariants}
              className="group p-6 rounded-xl border border-border hover:border-border/80 bg-card hover:bg-card/80 transition-all duration-300 hover:shadow-lg hover:shadow-black/5"
              role="listitem"
            >
              <div
                className={`w-10 h-10 rounded-lg ${feature.bg} flex items-center justify-center mb-4`}
                aria-hidden="true"
              >
                <feature.icon className={`w-5 h-5 ${feature.color}`} />
              </div>
              <h3 className="font-semibold mb-2 group-hover:text-foreground transition-colors">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
