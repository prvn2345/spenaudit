import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerClient } from "@/lib/supabase";
import { Resend } from "resend";

// ─── Rate Limiting ────────────────────────────────────────────────────────────
// Simple in-memory store. Replace with Upstash Redis in production
// when running multiple Vercel instances.

const requestLog = new Map<string, { count: number; windowEnd: number }>();

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000; // 1 hour
  const limit = 5;

  const entry = requestLog.get(clientIp);

  if (!entry || now > entry.windowEnd) {
    requestLog.set(clientIp, { count: 1, windowEnd: now + windowMs });
    return false;
  }

  if (entry.count >= limit) return true;

  entry.count++;
  return false;
}

// ─── Validation ───────────────────────────────────────────────────────────────

const captureSchema = z.object({
  emailAddress: z.string().email(),
  organization: z.string().optional(),
  jobTitle: z.string().optional(),
  reportId: z.string().min(1),
  monthlySavings: z.number().min(0),
  website: z.string().max(0).optional(), // Honeypot
});

// ─── Handler ──────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    // Rate limiting by IP
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("x-real-ip") ??
      "unknown";

    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { errorMessage: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Honeypot check — silently succeed to avoid revealing bot detection
    if (body.website) {
      return NextResponse.json({ success: true });
    }

    const parsed = captureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { errorMessage: "Invalid data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { emailAddress, organization, jobTitle, reportId, monthlySavings } =
      parsed.data;

    // Persist to Supabase
    const db = getServerClient();
    if (db) {
      // Deduplicate by email + report combo
      const { data: existing } = await db
        .from("leads")
        .select("id")
        .eq("email_address", emailAddress)
        .eq("report_id", reportId)
        .single();

      if (!existing) {
        await db.from("leads").insert({
          email_address: emailAddress,
          organization: organization ?? null,
          job_title: jobTitle ?? null,
          report_id: reportId,
          monthly_savings: monthlySavings,
          acquisition_source: "audit_results",
        });

        // Link email to the audit record
        await db
          .from("audits")
          .update({
            contact_email: emailAddress,
            organization: organization ?? null,
            job_title: jobTitle ?? null,
          })
          .eq("id", reportId);
      }
    }

    // Send confirmation email via Resend
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const resend = new Resend(resendKey);
      const highSavings = monthlySavings >= 500;

      await resend.emails.send({
        from: "SpendAudit <hello@spendaudit.ai>",
        to: emailAddress,
        subject: `Your AI Spend Audit — $${monthlySavings}/month in savings found`,
        html: buildConfirmationEmail({
          emailAddress,
          organization,
          reportId,
          monthlySavings,
          highSavings,
        }),
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Lead capture error:", err);
    return NextResponse.json(
      { errorMessage: "Failed to process request" },
      { status: 500 }
    );
  }
}

// ─── Email Template ───────────────────────────────────────────────────────────

function buildConfirmationEmail({
  emailAddress,
  organization,
  reportId,
  monthlySavings,
  highSavings,
}: {
  emailAddress: string;
  organization?: string;
  reportId: string;
  monthlySavings: number;
  highSavings: boolean;
}): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://spendaudit.ai";
  const reportUrl = `${appUrl}/results/${reportId}`;
  const annualSavings = monthlySavings * 12;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your AI Spend Audit Results</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f9fafb; margin: 0; padding: 40px 20px;">
  <div style="max-width: 560px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">

    <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); padding: 32px; text-align: center;">
      <div style="font-size: 24px; font-weight: 700; color: white; margin-bottom: 4px;">⚡ SpendAudit</div>
      <div style="color: rgba(255,255,255,0.8); font-size: 14px;">by Credex</div>
    </div>

    <div style="padding: 32px;">
      <h1 style="font-size: 22px; font-weight: 700; color: #111827; margin: 0 0 8px;">
        Your audit found $${monthlySavings}/month in savings
      </h1>
      <p style="color: #6b7280; font-size: 15px; margin: 0 0 24px; line-height: 1.6;">
        That's <strong style="color: #111827;">$${annualSavings.toLocaleString()}/year</strong> you could be keeping.
        ${organization ? `Here's your full audit for ${organization}.` : "Here's your full audit."}
      </p>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${reportUrl}" style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-weight: 600; font-size: 15px;">
          View my full audit →
        </a>
      </div>

      ${
        highSavings
          ? `
      <div style="background: #f0f4ff; border: 1px solid #c7d7fe; border-radius: 8px; padding: 20px; margin: 24px 0;">
        <div style="font-weight: 600; color: #3730a3; margin-bottom: 8px;">💡 You may qualify for Credex startup credits</div>
        <p style="color: #4338ca; font-size: 14px; margin: 0 0 12px; line-height: 1.5;">
          With $${monthlySavings}/month in AI spend, you likely qualify for startup credits through Credex's partner network — potentially covering months of usage.
        </p>
        <a href="https://credex.ai/credits" style="color: #4f46e5; font-size: 14px; font-weight: 500;">
          Learn about Credex credits →
        </a>
      </div>
      `
          : ""
      }

      <p style="color: #9ca3af; font-size: 13px; margin: 24px 0 0; line-height: 1.5;">
        This audit was generated by SpendAudit, a free tool by Credex.
        Pricing data is sourced from official vendor pages and verified regularly.
        <br><br>
        <a href="${appUrl}/unsubscribe?email=${encodeURIComponent(emailAddress)}" style="color: #9ca3af;">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
