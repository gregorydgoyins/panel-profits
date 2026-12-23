import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";
import { resolveSupabaseConfig } from "@/lib/supabase/config";

export const runtime = "nodejs";

function deriveScarcityTier(surviving: number | null | undefined): string {
  if (surviving === null || surviving === undefined) return "UNRATED";
  if (surviving < 2500) return "MICRO SUPPLY";
  if (surviving < 15000) return "TIGHT SUPPLY";
  if (surviving < 75000) return "MODERATE SUPPLY";
  return "HIGH SUPPLY";
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { url, anonKey } = resolveSupabaseConfig();
  const supabase = createClient(url, anonKey);

  const { data } = await supabase
    .from("panel_profits_scarcity_roi_mv5")
    .select(
      "issue_id, series, issue_number, publication_year, era_name, edition_scope, cover_url, parent_est_surviving_central, edition_theoretical_98_pool, cgc_98_grade_yield_pct, net_98_grading_spread_usd"
    )
    .eq("issue_id", id)
    .maybeSingle();

  const series = data?.series || "Panel Profits";
  const issueNum = data?.issue_number ? `#${data.issue_number}` : "";
  const year = data?.publication_year ? `(${data.publication_year})` : "";
  const era = data?.era_name || "Catalog";
  const scope = data?.edition_scope || "DIRECT";
  const tier = deriveScarcityTier(data?.parent_est_surviving_central);
  const pool98 =
    data?.edition_theoretical_98_pool != null
      ? Number(data.edition_theoretical_98_pool).toLocaleString("en-US")
      : "—";
  const yieldPct =
    data?.cgc_98_grade_yield_pct != null
      ? `${Number(data.cgc_98_grade_yield_pct).toFixed(1)}%`
      : "—";
  const spreadUsd =
    data?.net_98_grading_spread_usd != null
      ? `$${Number(data.net_98_grading_spread_usd).toLocaleString("en-US", {
          maximumFractionDigits: 0,
        })}`
      : "—";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          backgroundColor: "#07080B",
          color: "#F1F5F9",
          padding: "48px",
          fontFamily: "sans-serif",
          border: "2px solid #1E293B",
          justifyContent: "space-between",
          alignItems: "stretch",
        }}
      >
        {/* Left: Cover Art */}
        <div
          style={{
            width: "340px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0F131C",
            borderRadius: "16px",
            border: "1px solid #1E293B",
            overflow: "hidden",
          }}
        >
          {data?.cover_url ? (
            <img
              src={data.cover_url}
              alt={`${series} ${issueNum}`}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                color: "#64748B",
                fontSize: "24px",
              }}
            >
              <span>COMICBOOKSTOCKEXCHANGE</span>
            </div>
          )}
        </div>

        {/* Right: Trading Card Metrics */}
        <div
          style={{
            width: "720px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontSize: "18px",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#22D3EE",
                  textTransform: "uppercase",
                }}
              >
                {`COMICBOOKSTOCKEXCHANGE.COM • ${era} ERA`}
              </span>
              <span
                style={{
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#FBBF24",
                  backgroundColor: "#271F0E",
                  padding: "6px 14px",
                  borderRadius: "8px",
                  border: "1px solid #78350F",
                }}
              >
                {tier}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: "52px",
                fontWeight: 800,
                lineHeight: 1.1,
                color: "#FFFFFF",
              }}
            >
              {`${series} ${issueNum} ${year}`.trim()}
            </div>

            <div style={{ display: "flex", fontSize: "22px", color: "#94A3B8" }}>
              {`Edition Scope: ${scope} • Issue #${id}`}
            </div>
          </div>

          {/* 3 Stat Boxes */}
          <div style={{ display: "flex", gap: "20px" }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#0F131C",
                border: "1px solid #1E293B",
                borderRadius: "14px",
                padding: "20px",
              }}
            >
              <span style={{ fontSize: "16px", color: "#94A3B8", textTransform: "uppercase" }}>
                Est. 9.8 Pool
              </span>
              <span style={{ fontSize: "36px", fontWeight: 800, color: "#38BDF8", marginTop: "8px" }}>
                {pool98}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#0F131C",
                border: "1px solid #1E293B",
                borderRadius: "14px",
                padding: "20px",
              }}
            >
              <span style={{ fontSize: "16px", color: "#94A3B8", textTransform: "uppercase" }}>
                9.8 Pass Rate
              </span>
              <span style={{ fontSize: "36px", fontWeight: 800, color: "#C084FC", marginTop: "8px" }}>
                {yieldPct}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#0F131C",
                border: "1px solid #1E293B",
                borderRadius: "14px",
                padding: "20px",
              }}
            >
              <span style={{ fontSize: "16px", color: "#94A3B8", textTransform: "uppercase" }}>
                Net 9.8 Spread
              </span>
              <span style={{ fontSize: "36px", fontWeight: 800, color: "#34D399", marginTop: "8px" }}>
                {spreadUsd}
              </span>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
