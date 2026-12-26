import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { attachEquityTickers } from "@/lib/supply/mv5-helpers";

export const dynamic = "force-dynamic";

function normalizeUpcDigits(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}

function isUpcInput(raw: string): boolean {
  const digits = normalizeUpcDigits(raw);
  return digits.length >= 8 && digits.length <= 18 && digits.length >= raw.replace(/[\s-]/g, "").length;
}

export async function GET(request: Request) {
  const userClient = await createServerClient();
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const rawQuery = (searchParams.get("query") || "").trim();
  const rawUpc = (searchParams.get("upc") || "").trim();
  const preset = (searchParams.get("preset") || "under25").trim();

  const admin = createAdminServerClient();

  // Direct UPC / barcode lookup path (camera scan or numeric barcode input)
  const upcDigits = rawUpc
    ? normalizeUpcDigits(rawUpc)
    : isUpcInput(rawQuery)
      ? normalizeUpcDigits(rawQuery)
      : "";

  if (upcDigits.length >= 8) {
    const prefix12 = upcDigits.slice(0, 12);
    const { data: upcRows, error: upcErr } = await admin
      .from("pp_series_rows_full")
      .select(
        "pp_id, pp_series, pp_issue, pp_publication_year, pp_edition, pp_cover_url, pp_price_raw, pp_price_9_8, pp_upc"
      )
      .or(`pp_upc.eq.${upcDigits},pp_upc.like.${prefix12}%`)
      .limit(20);

    if (upcErr) {
      return NextResponse.json({ error: upcErr.message }, { status: 500 });
    }

    const matchedIds = (upcRows || [])
      .map((r) => String(r.pp_id || "").trim())
      .filter(Boolean);

    if (matchedIds.length > 0) {
      const { data: mvRows } = await admin
        .from("panel_profits_scarcity_roi_mv5")
        .select(
          "issue_id, series, issue_number, publication_year, era_name, edition_scope, cover_url, avg_raw_price, avg_cgc_98_price, cgc_98_grade_yield_pct, net_98_grading_spread_usd"
        )
        .in("issue_id", matchedIds)
        .limit(20);

      const mvById = new Map((mvRows || []).map((r) => [String(r.issue_id), r]));
      const merged = (upcRows || []).map((u) => {
        const hit = mvById.get(String(u.pp_id));
        if (hit) return hit;
        const rawP = u.pp_price_raw != null ? Number(u.pp_price_raw) : null;
        const p98 = u.pp_price_9_8 != null ? Number(u.pp_price_9_8) : null;
        const spread = rawP != null && p98 != null ? Number((p98 - rawP - 45).toFixed(2)) : null;
        return {
          issue_id: String(u.pp_id),
          series: String(u.pp_series || "Unknown Series"),
          issue_number: String(u.pp_issue || ""),
          publication_year: Number(u.pp_publication_year || 0),
          era_name: u.pp_publication_year && Number(u.pp_publication_year) < 1992 ? "Copper/Vintage" : "Modern",
          edition_scope: String(u.pp_edition || "DIRECT").toUpperCase(),
          cover_url: u.pp_cover_url || null,
          avg_raw_price: rawP,
          avg_cgc_98_price: p98,
          cgc_98_grade_yield_pct: null,
          net_98_grading_spread_usd: spread,
        };
      });

      return NextResponse.json({
        mode: "upc",
        upc: upcDigits,
        rows: await attachEquityTickers(merged),
      });
    }

    return NextResponse.json({ mode: "upc", upc: upcDigits, rows: [] });
  }

  let q = admin
    .from("panel_profits_scarcity_roi_mv5")
    .select(
      "issue_id, series, issue_number, publication_year, era_name, edition_scope, cover_url, avg_raw_price, avg_cgc_98_price, cgc_98_grade_yield_pct, net_98_grading_spread_usd"
    )
    .not("avg_cgc_98_price", "is", null)
    .order("net_98_grading_spread_usd", { ascending: false })
    .limit(30);

  if (rawQuery.length >= 2) {
    q = q.ilike("series", `%${rawQuery}%`);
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
  return NextResponse.json({ mode: "search", rows: await attachEquityTickers(data || []) });
}
