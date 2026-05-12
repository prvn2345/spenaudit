import type { Metadata } from "next";
import { getServerClient } from "@/lib/supabase";
import { ResultsView } from "./results-client";
import type { AuditReport } from "@/types/audit";

interface ReportPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ReportPageProps): Promise<Metadata> {
  const { id } = await params;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://spendaudit.ai";

  let monthlySavings = 0;
  try {
    const db = getServerClient();
    if (db) {
      const { data } = await db
        .from("audits")
        .select("report_payload")
        .eq("id", id)
        .eq("publicly_visible", true)
        .single();

      if (data?.report_payload) {
        const report = data.report_payload as unknown as AuditReport;
        monthlySavings = report.totalMonthlySavings ?? 0;
      }
    }
  } catch {
    // Non-critical
  }

  const pageTitle =
    monthlySavings > 0
      ? `AI Spend Audit — $${monthlySavings}/month in savings found`
      : "AI Spend Audit Results";

  return {
    title: pageTitle,
    description:
      "View this AI spend audit to see where the team is overpaying and how to cut costs.",
    openGraph: {
      title: pageTitle,
      description:
        "Free AI spend audit by SpendAudit. Find out where your team is overpaying for AI tools.",
      url: `${appUrl}/results/${id}`,
      images: [
        {
          url: `/api/og?id=${id}&savings=${monthlySavings}`,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description:
        "Free AI spend audit by SpendAudit. Find out where your team is overpaying for AI tools.",
      images: [`/api/og?id=${id}&savings=${monthlySavings}`],
    },
  };
}

async function fetchReportFromDb(id: string): Promise<AuditReport | null> {
  try {
    const db = getServerClient();
    if (!db) return null;

    const { data, error } = await db
      .from("audits")
      .select("report_payload")
      .eq("id", id)
      .eq("publicly_visible", true)
      .single();

    if (error || !data) return null;

    return data.report_payload as unknown as AuditReport;
  } catch {
    return null;
  }
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { id } = await params;
  const serverReport = await fetchReportFromDb(id);

  return <ResultsView reportId={id} serverReport={serverReport} />;
}
