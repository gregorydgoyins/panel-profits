import { createAdminServerClient } from "@/lib/supabase/admin";
import ce70ReferenceFmv from "@/lib/equity/ce70-reference-fmv.json";
import { getSovereignEquities } from "@/lib/equity/canonical-equities";

export type ScarcityTierShort = "MICRO" | "TIGHT" | "MOD" | "HIGH";

export interface Mv5SupplySnapshot {
  issueId: string;
  scarcityTier: ScarcityTierShort | null;
  survivingPool: number | null;
  pool98: number | null;
  yieldPct: number | null;
  roiPct: number | null;
  avg98Price: number | null;
  maxSafeRawBuy: number | null;
}

export function deriveScarcityTier(
  pool98: number | null,
  survivingPool: number | null
): ScarcityTierShort | null {
  if (pool98 !== null && Number.isFinite(pool98)) {
    if (pool98 <= 250) return "MICRO";
    if (pool98 <= 2500) return "TIGHT";
    if (pool98 <= 25000) return "MOD";
    return "HIGH";
  }
  if (survivingPool !== null && Number.isFinite(survivingPool)) {
    if (survivingPool <= 5000) return "MICRO";
    if (survivingPool <= 50000) return "TIGHT";
    if (survivingPool <= 250000) return "MOD";
    return "HIGH";
  }
  return null;
}

export function computeMaxSafeRawBuy(avg98Price: number | null): number | null {
  if (avg98Price === null || !Number.isFinite(avg98Price) || avg98Price <= 0) {
    return null;
  }
  return Math.max(0, Number((avg98Price * 0.5 - 45).toFixed(2)));
}

export function toMv5Snapshot(row: Record<string, unknown>): Mv5SupplySnapshot {
  const pool98 =
    row.edition_theoretical_98_pool !== null && row.edition_theoretical_98_pool !== undefined
      ? Number(row.edition_theoretical_98_pool)
      : null;
  const survivingPool =
    row.parent_est_surviving_central !== null && row.parent_est_surviving_central !== undefined
      ? Number(row.parent_est_surviving_central)
      : null;
  const yieldPct =
    row.cgc_98_grade_yield_pct !== null && row.cgc_98_grade_yield_pct !== undefined
      ? Number(row.cgc_98_grade_yield_pct)
      : null;
  const roiPct =
    row.net_roi_pct !== null && row.net_roi_pct !== undefined ? Number(row.net_roi_pct) : null;
  const avg98Price =
    row.avg_cgc_98_price !== null && row.avg_cgc_98_price !== undefined
      ? Number(row.avg_cgc_98_price)
      : null;

  return {
    issueId: String(row.issue_id || ""),
    scarcityTier: deriveScarcityTier(pool98, survivingPool),
    survivingPool,
    pool98,
    yieldPct,
    roiPct,
    avg98Price,
    maxSafeRawBuy: computeMaxSafeRawBuy(avg98Price),
  };
}

export interface Mv5LookupTarget {
  key: string;
  id?: string | null;
  series?: string | null;
  issueNumber?: string | null;
}

const MV5_SELECT_COLS =
  "issue_id, market_asset_id, series, issue_number, parent_est_surviving_central, edition_theoretical_98_pool, cgc_98_grade_yield_pct, net_roi_pct, avg_cgc_98_price";

export async function batchLookupMv5Supply(
  targets: Mv5LookupTarget[]
): Promise<Record<string, Mv5SupplySnapshot>> {
  const out: Record<string, Mv5SupplySnapshot> = {};
  if (!targets || targets.length === 0) return out;

  const supabase = createAdminServerClient();
  const idCandidates = Array.from(
    new Set(
      targets
        .map((t) => String(t.id || "").replace(/^pc_/, "").trim())
        .filter((v) => v.length > 0 && /^\d+$/.test(v))
    )
  );
  const seriesCandidates = Array.from(
    new Set(
      targets
        .map((t) => String(t.series || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 40);

  const [byIdRes, bySeriesRes] = await Promise.all([
    idCandidates.length > 0
      ? supabase
          .from("panel_profits_scarcity_roi_mv5")
          .select(MV5_SELECT_COLS)
          .in("issue_id", idCandidates)
      : Promise.resolve({ data: [] }),
    seriesCandidates.length > 0
      ? supabase
          .from("panel_profits_scarcity_roi_mv5")
          .select(MV5_SELECT_COLS)
          .in("series", seriesCandidates)
          .eq("edition_scope", "DIRECT")
          .limit(400)
      : Promise.resolve({ data: [] }),
  ]);

  const byIdMap = new Map<string, Mv5SupplySnapshot>();
  const bySeriesIssueMap = new Map<string, Mv5SupplySnapshot>();

  for (const row of [
    ...((byIdRes.data || []) as Record<string, unknown>[]),
    ...((bySeriesRes.data || []) as Record<string, unknown>[]),
  ]) {
    const snap = toMv5Snapshot(row);
    const iid = String(row.issue_id || "");
    const maid = String(row.market_asset_id || "").replace(/^pc_/, "");
    if (iid) byIdMap.set(iid, snap);
    if (maid) byIdMap.set(maid, snap);
    const normIssue = String(row.issue_number || "").replace(/^#/, "").replace(/^0+/, "") || "0";
    const skey = `${String(row.series || "").toLowerCase()}#${normIssue}`;
    if (!bySeriesIssueMap.has(skey)) {
      bySeriesIssueMap.set(skey, snap);
    }
  }

  for (const t of targets) {
    const cleanId = String(t.id || "").replace(/^pc_/, "").trim();
    const normIssue = String(t.issueNumber || "").replace(/^#/, "").replace(/^0+/, "") || "0";
    const skey = t.series ? `${t.series.toLowerCase()}#${normIssue}` : "";
    const hit = (cleanId ? byIdMap.get(cleanId) : undefined) || (skey ? bySeriesIssueMap.get(skey) : undefined);
    if (hit) {
      out[t.key] = hit;
    }
  }

  return out;
}

const CE70_BY_SERIES_ISSUE: Map<string, string> = (() => {
  const m = new Map<string, string>();
  const ref = ce70ReferenceFmv as Record<string, { seatNumber?: number; series?: string; issueNumber?: string }>;
  for (const [seatKey, meta] of Object.entries(ref)) {
    if (meta?.series && meta?.issueNumber) {
      const normIssue = String(meta.issueNumber).replace(/^#/, "").replace(/^0+/, "") || "0";
      m.set(
        `${meta.series.toLowerCase().trim()}#${normIssue}`,
        `seat-${meta.seatNumber ?? seatKey}`
      );
    }
  }
  return m;
})();

export async function attachEquityTickers<
  T extends { issue_id?: string; variant_issue_id?: string; series?: string; issue_number?: string; cover_url?: string | null }
>(rows: T[]): Promise<Array<T & { equity_ticker: string | null }>> {
  const sovereignMap = new Map<string, string>();
  try {
    const equities = await getSovereignEquities(200);
    for (const eq of equities) {
      if (eq.series && eq.issueNumber && eq.ticker) {
        const normIssue = String(eq.issueNumber).replace(/^#/, "").replace(/^0+/, "") || "0";
        sovereignMap.set(`${eq.series.toLowerCase().trim()}#${normIssue}`, eq.ticker);
      }
    }
  } catch {
    // Non-blocking fallback to CE70 map
  }

  // Enrich missing cover_url values from comics_market by asset_id
  const missingCoverIds = rows
    .filter((r) => !r.cover_url)
    .map((r) => String(r.issue_id || r.variant_issue_id || "").trim())
    .filter(Boolean);
  const coverMap = new Map<string, string>();
  if (missingCoverIds.length > 0) {
    try {
      const sb = createAdminServerClient();
      const { data: cmRows } = await sb
        .from("comics_market")
        .select("asset_id, cover_url")
        .in(
          "asset_id",
          missingCoverIds.flatMap((id) => [id, `pc_${id}`])
        )
        .not("cover_url", "is", null);
      for (const cm of (cmRows || []) as { asset_id: string; cover_url: string | null }[]) {
        if (cm.cover_url && cm.asset_id) {
          coverMap.set(cm.asset_id, cm.cover_url);
          coverMap.set(cm.asset_id.replace(/^pc_/, ""), cm.cover_url);
        }
      }
    } catch {
      // Non-blocking cover fallback
    }
  }

  return rows.map((r) => {
    const normIssue = String(r.issue_number || "").replace(/^#/, "").replace(/^0+/, "") || "0";
    const key = r.series ? `${r.series.toLowerCase().trim()}#${normIssue}` : "";
    const rowId = String(r.issue_id || r.variant_issue_id || "").trim();
    return {
      ...r,
      cover_url: r.cover_url || (rowId ? coverMap.get(rowId) : null) || null,
      equity_ticker:
        (key ? sovereignMap.get(key) || CE70_BY_SERIES_ISSUE.get(key) : null) ?? null,
    };
  });
}
