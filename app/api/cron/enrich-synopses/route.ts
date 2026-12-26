import { NextRequest, NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { getStorySummary, MIN_RICH_SYNOPSIS_CHARS } from "@/lib/comics/story-summary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Dynamic background synopsis pre-enrichment worker:
 * Pulls the highest-priority active-rail and high-volume catalog comics lacking a full
 * (>= 650 char) synopsis from `public.get_synopsis_enrichment_queue`, runs our verified
 * multi-source waterfall (Fandom -> GCD -> LoCG -> Gemini Grounded Web Search), and caches
 * upgraded dossiers in both `issue_story_summaries` and `pp_series_rows_full`.
 */
export async function GET(req: NextRequest) {
  if (!isCronAuthorized(req.headers)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = Date.now();
  const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 8, 20));
  const db = createAdminServerClient();

  const { data: queue, error: qErr } = await db.rpc("get_synopsis_enrichment_queue", { p_limit: limit });
  if (qErr) {
    return NextResponse.json({ ok: false, error: qErr.message }, { status: 500 });
  }

  const items: Array<{
    pp_id: string;
    series: string;
    issue_number: string;
    publication_year: number | null;
    publisher: string | null;
    gcd_issue_id: number | null;
    current_synopsis_len: number;
    priority_tier: string;
  }> = Array.isArray(queue) ? queue : [];

  const enriched: Array<{
    pp_id: string;
    title: string;
    tier: string;
    before_chars: number;
    after_chars: number;
    source: string;
  }> = [];
  let unchanged = 0;
  let errors = 0;

  for (const item of items) {
    if (Date.now() - startedAt > 48_000) break;
    try {
      const summary = await getStorySummary({
        series: item.series,
        issueNumber: item.issue_number,
        year: item.publication_year,
        publisher: item.publisher,
        ppId: item.pp_id,
        gcdIssueId: item.gcd_issue_id,
      });

      if (summary && summary.text.length > item.current_synopsis_len && summary.text.length >= MIN_RICH_SYNOPSIS_CHARS) {
        enriched.push({
          pp_id: item.pp_id,
          title: `${item.series} #${item.issue_number}${item.publication_year ? ` (${item.publication_year})` : ""}`,
          tier: item.priority_tier,
          before_chars: item.current_synopsis_len,
          after_chars: summary.text.length,
          source: summary.source,
        });
      } else {
        unchanged++;
      }
    } catch {
      errors++;
    }
  }

  return NextResponse.json({
    ok: true,
    queued: items.length,
    enriched_count: enriched.length,
    unchanged_count: unchanged,
    error_count: errors,
    duration_ms: Date.now() - startedAt,
    enriched,
  });
}

export async function POST(req: NextRequest) {
  return GET(req);
}
