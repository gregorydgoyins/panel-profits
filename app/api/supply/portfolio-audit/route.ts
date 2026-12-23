import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const MAX_HOLDINGS_PER_UPLOAD = 500;

interface HoldingPayload {
  issue_id?: string;
  series: string;
  issue_number: string;
  publication_year: number;
  grade: string;
  quantity: number;
}

export async function POST(request: Request) {
  const userClient = await createServerClient();
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    holdings?: HoldingPayload[];
  };
  const holdings = Array.isArray(body.holdings) ? body.holdings : [];

  if (holdings.length === 0) {
    return NextResponse.json({ error: "No holdings provided" }, { status: 400 });
  }
  if (holdings.length > MAX_HOLDINGS_PER_UPLOAD) {
    return NextResponse.json(
      {
        error: `Portfolio audit is capped at ${MAX_HOLDINGS_PER_UPLOAD} rows per upload (received ${holdings.length}).`,
      },
      { status: 400 }
    );
  }

  const admin = createAdminServerClient();
  const byIdRows: Record<string, unknown>[] = [];
  const byKeyRows: Record<string, unknown>[] = [];

  const ids = Array.from(
    new Set(holdings.map((h) => h.issue_id).filter((id): id is string => Boolean(id)))
  );
  for (let i = 0; i < ids.length; i += 250) {
    const chunk = ids.slice(i, i + 250);
    const { data, error } = await admin
      .from("panel_profits_scarcity_roi_mv5")
      .select(
        "issue_id, series, issue_number, publication_year, era_name, edition_scope, parent_est_surviving_central, effective_cgc_98, cgc_98_grade_yield_pct, avg_cgc_98_price, avg_raw_price, latest_sale_price, net_98_grading_spread_usd, net_roi_pct"
      )
      .in("issue_id", chunk);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (data) byIdRows.push(...data);
  }

  const seriesWithoutId = Array.from(
    new Set(holdings.filter((h) => !h.issue_id && h.series).map((h) => h.series))
  );
  for (let i = 0; i < seriesWithoutId.length; i += 40) {
    const chunk = seriesWithoutId.slice(i, i + 40);
    const { data, error } = await admin
      .from("panel_profits_scarcity_roi_mv5")
      .select(
        "issue_id, series, issue_number, publication_year, era_name, edition_scope, parent_est_surviving_central, effective_cgc_98, cgc_98_grade_yield_pct, avg_cgc_98_price, avg_raw_price, latest_sale_price, net_98_grading_spread_usd, net_roi_pct"
      )
      .in("series", chunk);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (data) byKeyRows.push(...data);
  }

  return NextResponse.json({ byIdRows, byKeyRows });
}
