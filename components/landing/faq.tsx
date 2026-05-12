"use client";

import React from "react";
import { motion } from "framer-motion";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "Is this actually free?",
    answer:
      "Yes, completely. Running an audit costs nothing and requires no account. We make money when teams connect with Credex for startup AI credits — but that's entirely optional and only relevant if you qualify.",
  },
  {
    question: "How accurate is the pricing data?",
    answer:
      "We verify pricing directly from official vendor pricing pages and update it regularly. All prices include the source URL and verification date. We don't use AI to estimate prices — every number comes from a real pricing page.",
  },
  {
    question: "Do you store my data?",
    answer:
      "Audit results are stored to generate shareable URLs. We don't require an account, and personal details (email, company) are only collected if you choose to receive your audit by email. We never sell data.",
  },
  {
    question: "What's Credex and why is it mentioned?",
    answer:
      "Credex is a startup that helps early-stage companies access AI infrastructure credits from providers like Anthropic, OpenAI, and others. SpendAudit is a free tool they built to help teams understand their AI spend. If your audit shows high API costs, Credex may be able to help offset them.",
  },
  {
    question: "Why rules-based instead of AI for pricing logic?",
    answer:
      "AI models hallucinate prices. A deterministic rules engine with verified data is more reliable for financial recommendations. We do use AI for the personalized summary text — but never for the actual savings calculations.",
  },
  {
    question: "What if my tool isn't listed?",
    answer:
      "We currently support Cursor, GitHub Copilot, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, Windsurf, and v0. We're adding more tools regularly. If you need a specific tool analyzed, reach out and we'll prioritize it.",
  },
  {
    question: "Can I share my audit results?",
    answer:
      "Yes. Every audit gets a unique public URL that you can share with your team, CFO, or investors. The public view hides personal details like your email but shows all the recommendations and savings calculations.",
  },
];

export function FAQ() {
  return (
    <section
      id="faq"
      className="py-24 bg-background"
      aria-labelledby="faq-heading"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.h2
            id="faq-heading"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl font-bold tracking-tight mb-4"
          >
            Common questions
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground"
          >
            Everything you need to know before running your audit.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <Accordion.Root type="single" collapsible className="space-y-3">
            {faqs.map((faq, index) => (
              <Accordion.Item
                key={index}
                value={`item-${index}`}
                className="border border-border rounded-xl overflow-hidden"
              >
                <Accordion.Header>
                  <Accordion.Trigger
                    className={cn(
                      "flex w-full items-center justify-between px-6 py-4 text-left text-sm font-medium",
                      "hover:bg-muted/50 transition-colors",
                      "data-[state=open]:bg-muted/30",
                      "[&[data-state=open]>svg]:rotate-180"
                    )}
                  >
                    {faq.question}
                    <ChevronDown
                      className="w-4 h-4 text-muted-foreground transition-transform duration-200 shrink-0 ml-4"
                      aria-hidden="true"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden data-[state=open]:animate-accordion-down data-[state=closed]:animate-accordion-up">
                  <div className="px-6 pb-4 pt-0 text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </motion.div>
      </div>
    </section>
  );
}
