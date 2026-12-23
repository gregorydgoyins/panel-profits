import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const userClient = await createServerClient();
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const admin = createAdminServerClient();
  const { data: wl, error: wlErr } = await admin
    .from("user_issue_watchlists")
    .select("id, issue_id, target_grade, target_max_price_usd, alert_enabled, created_at_utc")
    .eq("user_id", user.id)
    .order("created_at_utc", { ascending: false });

  if (wlErr) {
    return NextResponse.json({ error: wlErr.message }, { status: 500 });
  }

  const items = wl || [];
  if (items.length === 0) {
    return NextResponse.json({ rows: [] });
  }

  const ids = Array.from(new Set(items.map((i) => String(i.issue_id))));
  const { data: mvData } = await admin
    .from("panel_profits_scarcity_roi_mv5")
    .select(
      "issue_id, series, issue_number, publication_year, era_name, edition_scope, avg_cgc_98_price, avg_raw_price, latest_sale_price"
    )
    .in("issue_id", ids);

  const mvMap = new Map<string, Record<string, unknown>>();
  for (const m of mvData || []) {
    mvMap.set(String(m.issue_id), m as Record<string, unknown>);
  }

  return NextResponse.json({
    rows: items.map((it) => ({
      ...it,
      mv: mvMap.get(String(it.issue_id)) || null,
    })),
  });
}
