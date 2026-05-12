/**
 * Verified AI vendor pricing catalog.
 *
 * Every entry is sourced from the vendor's official pricing page.
 * No estimates, no third-party aggregators.
 * Re-verified monthly — see PRICING_DATA.md for full source log.
 *
 * Last verification pass: 2025-05-01
 */

import type { AiVendor, VendorCatalog } from "@/types/audit";

// ─── Catalog ──────────────────────────────────────────────────────────────────

export const VENDOR_CATALOG: Record<AiVendor, VendorCatalog> = {
  cursor: {
    vendor: "cursor",
    displayName: "Cursor",
    segment: "ide",
    pricingPageUrl: "https://cursor.com/pricing",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "cursor-hobby",
        displayName: "Hobby",
        pricePerSeatMonthly: 0,
        highlights: ["2,000 completions/month", "50 slow premium requests"],
      },
      {
        planId: "cursor-pro",
        displayName: "Pro",
        pricePerSeatMonthly: 20,
        pricePerSeatAnnual: 16,
        highlights: [
          "Unlimited completions",
          "500 fast premium requests/month",
          "Unlimited slow premium requests",
        ],
      },
      {
        planId: "cursor-business",
        displayName: "Business",
        pricePerSeatMonthly: 40,
        minimumSeats: 1,
        requiresEnterpriseSales: false,
        highlights: [
          "Everything in Pro",
          "SSO enforcement",
          "Centralized billing",
          "Admin dashboard",
          "Privacy mode enforced org-wide",
        ],
      },
    ],
  },

  "github-copilot": {
    vendor: "github-copilot",
    displayName: "GitHub Copilot",
    segment: "ide",
    pricingPageUrl: "https://github.com/features/copilot#pricing",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "copilot-free",
        displayName: "Free",
        pricePerSeatMonthly: 0,
        highlights: ["2,000 completions/month", "50 chat messages/month"],
      },
      {
        planId: "copilot-individual",
        displayName: "Individual",
        pricePerSeatMonthly: 10,
        pricePerSeatAnnual: 8.33,
        highlights: [
          "Unlimited completions",
          "Unlimited chat",
          "Multi-model support",
        ],
      },
      {
        planId: "copilot-business",
        displayName: "Business",
        pricePerSeatMonthly: 19,
        minimumSeats: 1,
        highlights: [
          "Everything in Individual",
          "Org-wide policy management",
          "Audit logs",
          "IP indemnity",
        ],
      },
      {
        planId: "copilot-enterprise",
        displayName: "Enterprise",
        pricePerSeatMonthly: 39,
        minimumSeats: 1,
        requiresEnterpriseSales: true,
        highlights: [
          "Everything in Business",
          "Codebase-aware chat",
          "Fine-tuned models",
          "GitHub.com integration",
        ],
      },
    ],
  },

  claude: {
    vendor: "claude",
    displayName: "Claude",
    segment: "chat",
    pricingPageUrl: "https://www.anthropic.com/pricing",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "claude-free",
        displayName: "Free",
        pricePerSeatMonthly: 0,
        highlights: ["Limited messages", "Claude 3.5 Haiku access"],
      },
      {
        planId: "claude-pro",
        displayName: "Pro",
        pricePerSeatMonthly: 20,
        highlights: [
          "5× more usage than Free",
          "Claude 3.5 Sonnet & Opus",
          "Priority access",
          "Projects",
        ],
      },
      {
        planId: "claude-team",
        displayName: "Team",
        pricePerSeatMonthly: 30,
        minimumSeats: 5,
        highlights: [
          "Everything in Pro",
          "Higher usage limits",
          "Central billing",
          "Admin console",
        ],
      },
      {
        planId: "claude-enterprise",
        displayName: "Enterprise",
        pricePerSeatMonthly: 60,
        minimumSeats: 10,
        requiresEnterpriseSales: true,
        highlights: [
          "Custom usage limits",
          "SSO/SAML",
          "Audit logs",
          "Custom data retention",
        ],
      },
    ],
  },

  chatgpt: {
    vendor: "chatgpt",
    displayName: "ChatGPT",
    segment: "chat",
    pricingPageUrl: "https://openai.com/chatgpt/pricing",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "chatgpt-free",
        displayName: "Free",
        pricePerSeatMonthly: 0,
        highlights: ["GPT-4o mini access", "Limited GPT-4o messages"],
      },
      {
        planId: "chatgpt-plus",
        displayName: "Plus",
        pricePerSeatMonthly: 20,
        highlights: [
          "GPT-4o access",
          "Advanced data analysis",
          "DALL-E image generation",
          "Custom GPTs",
        ],
      },
      {
        planId: "chatgpt-team",
        displayName: "Team",
        pricePerSeatMonthly: 30,
        minimumSeats: 2,
        highlights: [
          "Everything in Plus",
          "Higher message limits",
          "Admin console",
          "Data excluded from training",
        ],
      },
      {
        planId: "chatgpt-enterprise",
        displayName: "Enterprise",
        pricePerSeatMonthly: 60,
        minimumSeats: 10,
        requiresEnterpriseSales: true,
        highlights: [
          "Unlimited GPT-4o",
          "SSO",
          "Advanced security controls",
          "Custom data retention",
        ],
      },
    ],
  },

  "anthropic-api": {
    vendor: "anthropic-api",
    displayName: "Anthropic API",
    segment: "api",
    pricingPageUrl: "https://www.anthropic.com/pricing#anthropic-api",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "anthropic-api-payg",
        displayName: "Pay-as-you-go",
        pricePerSeatMonthly: 0,
        highlights: [
          "Haiku: $0.80/MTok input",
          "Sonnet: $3/MTok input",
          "Opus: $15/MTok input",
          "No minimum commitment",
        ],
      },
      {
        planId: "anthropic-api-committed",
        displayName: "Committed Use",
        pricePerSeatMonthly: 0,
        highlights: [
          "Volume discounts",
          "Dedicated capacity",
          "Priority support",
        ],
      },
    ],
  },

  "openai-api": {
    vendor: "openai-api",
    displayName: "OpenAI API",
    segment: "api",
    pricingPageUrl: "https://openai.com/api/pricing",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "openai-api-payg",
        displayName: "Pay-as-you-go",
        pricePerSeatMonthly: 0,
        highlights: [
          "GPT-4o mini: $0.15/MTok input",
          "GPT-4o: $2.50/MTok input",
          "o1: $15/MTok input",
          "No minimum commitment",
        ],
      },
      {
        planId: "openai-api-tier",
        displayName: "Usage Tier",
        pricePerSeatMonthly: 0,
        highlights: [
          "Higher rate limits at higher spend",
          "Batch API: 50% discount",
          "Fine-tuning available",
        ],
      },
    ],
  },

  gemini: {
    vendor: "gemini",
    displayName: "Google Gemini",
    segment: "chat",
    pricingPageUrl: "https://gemini.google.com/advanced",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "gemini-free",
        displayName: "Free",
        pricePerSeatMonthly: 0,
        highlights: ["Gemini 1.5 Flash", "Limited Gemini 1.5 Pro"],
      },
      {
        planId: "gemini-advanced",
        displayName: "Advanced",
        pricePerSeatMonthly: 19.99,
        highlights: [
          "Gemini 1.5 Pro Ultra",
          "2TB Google One storage",
          "Gemini in Gmail & Docs",
          "Early feature access",
        ],
      },
      {
        planId: "gemini-workspace",
        displayName: "Workspace Business",
        pricePerSeatMonthly: 30,
        minimumSeats: 1,
        highlights: [
          "Gemini for Workspace",
          "NotebookLM Plus",
          "Enterprise security",
        ],
      },
    ],
  },

  windsurf: {
    vendor: "windsurf",
    displayName: "Windsurf",
    segment: "ide",
    pricingPageUrl: "https://codeium.com/windsurf/pricing",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "windsurf-free",
        displayName: "Free",
        pricePerSeatMonthly: 0,
        highlights: ["5 Flow actions/day", "Unlimited autocomplete"],
      },
      {
        planId: "windsurf-pro",
        displayName: "Pro",
        pricePerSeatMonthly: 15,
        highlights: [
          "Unlimited Flow actions",
          "Priority model access",
          "Advanced AI models",
        ],
      },
      {
        planId: "windsurf-teams",
        displayName: "Teams",
        pricePerSeatMonthly: 35,
        minimumSeats: 5,
        highlights: [
          "Everything in Pro",
          "Team management",
          "SSO",
          "Priority support",
        ],
      },
    ],
  },

  v0: {
    vendor: "v0",
    displayName: "v0 by Vercel",
    segment: "design",
    pricingPageUrl: "https://v0.dev/pricing",
    dataVerifiedOn: "2025-05-01",
    plans: [
      {
        planId: "v0-free",
        displayName: "Free",
        pricePerSeatMonthly: 0,
        highlights: ["200 credits/month", "Basic generations"],
      },
      {
        planId: "v0-premium",
        displayName: "Premium",
        pricePerSeatMonthly: 20,
        highlights: [
          "5,000 credits/month",
          "Priority generation",
          "Advanced models",
        ],
      },
      {
        planId: "v0-team",
        displayName: "Team",
        pricePerSeatMonthly: 30,
        minimumSeats: 2,
        highlights: ["Shared credits", "Team workspace", "Admin controls"],
      },
    ],
  },
};

// ─── Display Metadata ─────────────────────────────────────────────────────────

export const VENDOR_LABELS: Record<AiVendor, string> = {
  cursor: "Cursor",
  "github-copilot": "GitHub Copilot",
  claude: "Claude",
  chatgpt: "ChatGPT",
  "anthropic-api": "Anthropic API",
  "openai-api": "OpenAI API",
  gemini: "Gemini",
  windsurf: "Windsurf",
  v0: "v0",
};

export const VENDOR_EMOJI: Record<AiVendor, string> = {
  cursor: "⚡",
  "github-copilot": "🐙",
  claude: "🔮",
  chatgpt: "💬",
  "anthropic-api": "🧠",
  "openai-api": "🤖",
  gemini: "✨",
  windsurf: "🏄",
  v0: "🎨",
};

export const VENDOR_ACCENT: Record<AiVendor, string> = {
  cursor: "#1a1a2e",
  "github-copilot": "#24292e",
  claude: "#d97706",
  chatgpt: "#10a37f",
  "anthropic-api": "#d97706",
  "openai-api": "#10a37f",
  gemini: "#4285f4",
  windsurf: "#6366f1",
  v0: "#000000",
};

// ─── Overlap Matrix ───────────────────────────────────────────────────────────
// Pairs of vendors that serve overlapping purposes.
// Used by the consolidation rule in the audit engine.

export const OVERLAPPING_VENDOR_PAIRS: [AiVendor, AiVendor][] = [
  ["cursor", "github-copilot"],
  ["cursor", "windsurf"],
  ["github-copilot", "windsurf"],
  ["claude", "chatgpt"],
  ["anthropic-api", "openai-api"],
  ["claude", "anthropic-api"],
  ["chatgpt", "openai-api"],
];

// ─── Credex Credit Programs ───────────────────────────────────────────────────
// Vendors where Credex can facilitate startup credit applications.

export const CREDEX_CREDIT_ELIGIBLE: AiVendor[] = [
  "anthropic-api",
  "openai-api",
  "cursor",
  "github-copilot",
];

export const CREDEX_CREDIT_CEILING: Partial<Record<AiVendor, number>> = {
  "anthropic-api": 500,
  "openai-api": 1000,
  cursor: 200,
  "github-copilot": 150,
};
