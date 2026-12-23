import { NextResponse } from "next/server";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const issueId = (searchParams.get("issueId") || "").trim();
  if (!issueId) {
    return NextResponse.json({ error: "issueId is required" }, { status: 400 });
  }

  const supabase = createAdminServerClient();

  const [rpcRes, mvRes, tlRpcRes, obsRes] = await Promise.all([
    supabase.rpc("get_issue_supply_tear_sheet", { p_issue_id: issueId }),
    supabase
      .from("panel_profits_scarcity_roi_mv5")
      .select("*")
      .eq("issue_id", issueId)
      .maybeSingle(),
    supabase.rpc("get_issue_price_vs_census_timeline", { p_issue_id: issueId }),
    supabase
      .from("monthly_timeline_observations")
      .select("track_grade, observed_date, price_usd")
      .eq("catalog_id", issueId)
      .order("observed_date", { ascending: true })
      .limit(240),
  ]);

  let summary: Record<string, unknown> | null = null;
  let slots: unknown[] = [];
  let rpcWarning: string | null = null;

  if (!rpcRes.error && rpcRes.data) {
    const payload = Array.isArray(rpcRes.data) ? rpcRes.data[0] : rpcRes.data;
    summary = (payload?.summary ?? payload?.issue ?? payload) as Record<string, unknown>;
    slots = (payload?.cgc_115_slots ?? payload?.census_slots ?? payload?.slots ?? []) as unknown[];
  } else if (mvRes.data) {
    rpcWarning = rpcRes.error?.message || "Loaded from MV5 fallback.";
    const mvRow = mvRes.data as Record<string, unknown>;
    const pool98 = mvRow.edition_theoretical_98_pool as number | null;
    const eff98 = mvRow.effective_cgc_98 as number | null;
    const satPct =
      pool98 && pool98 > 0 && eff98 !== null
        ? Number(((eff98 / pool98) * 100).toFixed(2))
        : null;

    summary = {
      ...mvRow,
      pool_saturation_pct: satPct,
    };

    const { data: slotData } = await supabase
      .from("panel_profits_cgc_115_slots_v5")
      .select("label_category, grade, graded_count")
      .eq("series", String(mvRow.series))
      .eq("issue_number", String(mvRow.issue_number))
      .eq("publication_year", Number(mvRow.publication_year));

    slots = slotData || [];
  } else {
    return NextResponse.json(
      { error: mvRes.error?.message || `Issue ${issueId} not found.` },
      { status: 404 }
    );
  }

  const series = String(summary.series || "");
  const issueNumber = String(summary.issue_number || "");
  const pubYear = Number(summary.publication_year || 0);
  const marketAssetId = String(summary.market_asset_id || issueId);

  const [sibRes, cmRes] = await Promise.all([
    series && pubYear
      ? supabase
          .from("panel_profits_scarcity_roi_mv5")
          .select(
            "issue_id, edition_scope, variant, edition_allocated_gross, edition_theoretical_98_pool, avg_cgc_98_price"
          )
          .eq("series", series)
          .eq("issue_number", issueNumber)
          .eq("publication_year", pubYear)
          .order("edition_allocated_gross", { ascending: true })
      : Promise.resolve({ data: [] }),
    supabase
      .from("comics_market")
      .select("cover_url, diamond_code, bibliographic_specs, verified_sales_ledger")
      .eq("asset_id", marketAssetId)
      .maybeSingle(),
  ]);

  return NextResponse.json({
    summary,
    slots,
    rpcWarning,
    siblings: sibRes.data || [],
    market: cmRes.data || null,
    timeline: (tlRpcRes.data as { timeline?: unknown[] } | null)?.timeline || [],
    monthlyObservations: obsRes.data || [],
  });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    issueId?: string;
    rawCostUsd?: number;
    gradingFeeUsd?: number;
  };
  if (!body.issueId || !Number.isFinite(body.rawCostUsd) || !Number.isFinite(body.gradingFeeUsd)) {
    return NextResponse.json({ error: "Invalid EV simulation parameters" }, { status: 400 });
  }

  const supabase = createAdminServerClient();
  const { data, error } = await supabase.rpc("simulate_cgc_grading_ev", {
    p_issue_id: String(body.issueId),
    p_raw_cost_usd: Number(body.rawCostUsd),
    p_grading_fee_usd: Number(body.gradingFeeUsd),
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json(data);
}
