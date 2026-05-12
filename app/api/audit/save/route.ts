import { NextRequest, NextResponse } from "next/server";
import { getServerClient } from "@/lib/supabase";
import type { AuditReport } from "@/types/audit";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { reportPayload } = body as { reportPayload: AuditReport };

    if (!reportPayload?.reportId) {
      return NextResponse.json(
        { errorMessage: "Invalid report payload" },
        { status: 400 }
      );
    }

    const db = getServerClient();

    // Graceful degradation when Supabase is not configured
    if (!db) {
      return NextResponse.json({
        payload: { id: reportPayload.reportId },
        statusNote: "Storage not configured — report processed locally",
      });
    }

    const { data, error } = await db
      .from("audits")
      .insert({
        id: reportPayload.reportId,
        report_payload: reportPayload as unknown as Record<string, unknown>,
        publicly_visible: true,
        created_at: reportPayload.generatedAt,
      })
      .select("id")
      .single();

    if (error) {
      // Duplicate key = already saved, return existing ID
      if (error.code === "23505") {
        return NextResponse.json({ payload: { id: reportPayload.reportId } });
      }
      console.error("Supabase insert error:", error);
      return NextResponse.json({ payload: { id: reportPayload.reportId } });
    }

    return NextResponse.json({ payload: data });
  } catch (err) {
    console.error("Save report error:", err);
    return NextResponse.json(
      { errorMessage: "Failed to save report" },
      { status: 500 }
    );
  }
}
