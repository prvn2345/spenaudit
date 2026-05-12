/**
 * Core domain types for the Credex SpendAudit platform.
 * All financial calculations use these interfaces as the contract
 * between the audit engine, UI, and persistence layer.
 */

// ─── Supported AI Vendors ────────────────────────────────────────────────────

export type AiVendor =
  | "cursor"
  | "github-copilot"
  | "claude"
  | "chatgpt"
  | "anthropic-api"
  | "openai-api"
  | "gemini"
  | "windsurf"
  | "v0";

// ─── Team Context ─────────────────────────────────────────────────────────────

export type WorkflowCategory =
  | "coding"
  | "writing"
  | "data"
  | "research"
  | "mixed";

// ─── Input Model ─────────────────────────────────────────────────────────────

export interface SubscriptionEntry {
  vendor: AiVendor;
  planId: string;
  monthlyBill: number;
  seatCount: number;
}

export interface AuditRequest {
  subscriptions: SubscriptionEntry[];
  headcount: number;
  primaryWorkflow: WorkflowCategory;
}

// ─── Recommendation Model ─────────────────────────────────────────────────────

export type FindingType =
  | "downgrade"
  | "upgrade"
  | "consolidate"
  | "cancel"
  | "optimize"
  | "credits";

export type ImpactLevel = "critical" | "high" | "medium" | "low" | "info";

export interface AuditFinding {
  uid: string;
  vendor: AiVendor;
  findingType: FindingType;
  impactLevel: ImpactLevel;
  headline: string;
  summary: string;
  rationale: string;
  currentMonthlyBill: number;
  projectedMonthlyBill: number;
  monthlySavings: number;
  annualSavings: number;
  suggestedVendor?: string;
  suggestedPlan?: string;
  credexOpportunity: boolean;
  ctaUrl?: string;
}

// ─── Report Model ─────────────────────────────────────────────────────────────

export interface AuditReport {
  reportId: string;
  generatedAt: string;
  request: AuditRequest;
  findings: AuditFinding[];
  totalCurrentSpend: number;
  totalProjectedSpend: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsRatio: number;
  healthScore: number; // 0–100, higher = better optimized
  narrativeSummary?: string;
}

// ─── Lead Model ───────────────────────────────────────────────────────────────

export interface ContactCapture {
  emailAddress: string;
  organization?: string;
  jobTitle?: string;
  teamSize?: number;
  reportId: string;
}

// ─── Persistence Model ────────────────────────────────────────────────────────

export interface PersistedReport {
  id: string;
  report_payload: AuditReport;
  contact_email?: string;
  organization?: string;
  job_title?: string;
  created_at: string;
  publicly_visible: boolean;
}

// ─── Pricing Catalog ─────────────────────────────────────────────────────────

export interface PlanDefinition {
  planId: string;
  displayName: string;
  pricePerSeatMonthly: number;
  pricePerSeatAnnual?: number;
  minimumSeats?: number;
  maximumSeats?: number;
  highlights: string[];
  requiresEnterpriseSales?: boolean;
}

export interface VendorCatalog {
  vendor: AiVendor;
  displayName: string;
  segment: "ide" | "chat" | "api" | "design";
  plans: PlanDefinition[];
  pricingPageUrl: string;
  dataVerifiedOn: string;
}

// ─── API Contracts ────────────────────────────────────────────────────────────

export interface ServiceResponse<T> {
  payload?: T;
  errorMessage?: string;
  statusNote?: string;
}

export interface NarrativeResponse {
  narrative: string;
  generatedByAi: boolean;
  modelUsed?: string;
}
