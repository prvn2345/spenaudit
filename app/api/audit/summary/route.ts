import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { buildFallbackNarrative } from "@/lib/audit-engine";
import type { AuditReport } from "@/types/audit";

/**
 * Generates a personalized ~100-word narrative for an audit report.
 * Uses Claude 3.5 Haiku for speed and cost efficiency.
 * Falls back to a template narrative if the API is unavailable.
 *
 * Full prompt documented in PROMPTS.md.
 */

const NARRATIVE_INSTRUCTIONS = `You are a financial advisor for engineering teams. Analyze this AI tool spend audit and write a concise, personalized 80-100 word summary.

Be specific about the dollar amounts and tools. Use plain language — no jargon. Sound like a knowledgeable colleague, not a consultant.

Focus on:
1. The biggest savings opportunity (be specific)
2. One actionable next step
3. An honest assessment of their current spend

Do NOT use bullet points. Write in flowing prose. Do NOT start with "I" or "Your audit shows".`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { report } = body as { report: AuditReport; reportId: string };

    if (!report) {
      return NextResponse.json(
        { errorMessage: "Missing report" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;

    // Graceful fallback when API key is not configured
    if (!apiKey) {
      return NextResponse.json({
        narrative: buildFallbackNarrative(report),
        generatedByAi: false,
        modelUsed: null,
      });
    }

    const client = new Anthropic({ apiKey });

    const subscriptionSummary = report.request.subscriptions
      .map((s) => `${s.vendor}: $${s.monthlyBill}/month (${s.seatCount} seats)`)
      .join(", ");

    const topFindings = report.findings
      .slice(0, 3)
      .map((f) => `${f.headline} (saves $${f.monthlySavings}/month)`)
      .join("; ");

    const contextBlock = `
Team size: ${report.request.headcount} people
Primary workflow: ${report.request.primaryWorkflow}
Subscriptions: ${subscriptionSummary}
Total monthly spend: $${report.totalCurrentSpend}
Total monthly savings found: $${report.totalMonthlySavings}
Annual savings: $${report.totalAnnualSavings}
Savings ratio: ${report.savingsRatio}%
Top findings: ${topFindings}
Total findings: ${report.findings.length}
    `.trim();

    const message = await client.messages.create({
      model: "claude-3-5-haiku-20241022",
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content: `${NARRATIVE_INSTRUCTIONS}\n\nAudit data:\n${contextBlock}`,
        },
      ],
    });

    const narrativeText =
      message.content[0].type === "text" ? message.content[0].text : null;

    if (!narrativeText) throw new Error("Empty response from Claude");

    return NextResponse.json({
      narrative: narrativeText.trim(),
      generatedByAi: true,
      modelUsed: "claude-3-5-haiku",
    });
  } catch (err) {
    console.error("Narrative generation error:", err);

    // Always return something — never fail the user
    try {
      const body = await request.clone().json();
      return NextResponse.json({
        narrative: buildFallbackNarrative(body.report),
        generatedByAi: false,
        modelUsed: null,
      });
    } catch {
      return NextResponse.json({
        narrative:
          "Your AI spend audit is complete. Review the findings above to identify your biggest savings opportunities.",
        generatedByAi: false,
        modelUsed: null,
      });
    }
  }
}
