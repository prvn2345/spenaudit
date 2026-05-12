import { NextRequest, NextResponse } from "next/server";

/**
 * OG Image generation endpoint.
 * Returns a simple redirect to a static OG image for now.
 * Full dynamic OG image generation with @vercel/og is planned for v2.
 *
 * Query params:
 * - id: audit ID
 * - savings: monthly savings amount
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const savings = searchParams.get("savings") ?? "0";
  const savingsNum = parseInt(savings, 10);

  // For now, redirect to the default OG image
  // In v2, this will generate a dynamic image with the savings amount
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://spendaudit.ai";

  // Return a simple JSON response describing the OG image
  // The actual image would be generated with @vercel/og in production
  return NextResponse.json({
    title: savingsNum > 0
      ? `AI Spend Audit — $${savingsNum}/month in savings found`
      : "AI Spend Audit Results",
    description: "Free AI spend audit by SpendAudit. Find out where your team is overpaying for AI tools.",
    imageUrl: `${appUrl}/og-image.png`,
  });
}
