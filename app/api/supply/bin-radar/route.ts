import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { attachEquityTickers } from "@/lib/supply/mv5-helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const userClient = await createServerClient();
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("query") || "").trim();
  const preset = (searchParams.get("preset") || "under25").trim();

  const admin = createAdminServerClient();
  let q = admin
    .from("panel_profits_scarcity_roi_mv5")
    .select(
      "issue_id, series, issue_number, publication_year, era_name, edition_scope, cover_url, avg_raw_price, avg_cgc_98_price, cgc_98_grade_yield_pct, net_98_grading_spread_usd"
    )
    .not("avg_cgc_98_price", "is", null)
    .order("net_98_grading_spread_usd", { ascending: false })
    .limit(30);

  if (query.length >= 2) {
    q = q.ilike("series", `%${query}%`);
  } else if (preset === "under25") {
    q = q.lte("avg_raw_price", 25).gt("net_98_grading_spread_usd", 0);
  } else if (preset === "copper_newsstand") {
    q = q.eq("era_name", "Copper").eq("edition_scope", "NEWSSTAND");
  } else if (preset === "low_yield_modern") {
    q = q.eq("era_name", "Modern").lte("cgc_98_grade_yield_pct", 35);
  }

  const { data, error } = await q;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ rows: await attachEquityTickers(data || []) });
}
