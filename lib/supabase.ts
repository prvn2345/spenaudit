/**
 * Supabase client factory.
 *
 * Two clients:
 * - Browser client: uses the anon key, safe to expose to the client
 * - Server client: uses the service role key, server-side only
 *
 * Both return null gracefully when environment variables are missing,
 * allowing the app to run in development without a Supabase project.
 */

import { createClient } from "@supabase/supabase-js";

const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** Client-side Supabase instance (anon key, RLS enforced). */
export function getBrowserClient() {
  if (!projectUrl || !anonKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }
  return createClient(projectUrl, anonKey);
}

/** Server-side Supabase instance (service role key, bypasses RLS). */
export function getServerClient() {
  if (!projectUrl || !serviceKey) {
    return null; // Graceful degradation when not configured
  }
  return createClient(projectUrl, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// ─── Database Schema Types ────────────────────────────────────────────────────

export interface DbAuditRow {
  id: string;
  report_payload: Record<string, unknown>;
  contact_email: string | null;
  organization: string | null;
  job_title: string | null;
  created_at: string;
  publicly_visible: boolean;
}

export interface DbLeadRow {
  id: string;
  email_address: string;
  organization: string | null;
  job_title: string | null;
  report_id: string | null;
  monthly_savings: number | null;
  acquisition_source: string;
  created_at: string;
}
