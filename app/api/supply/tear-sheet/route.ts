import { NextResponse } from "next/server";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { getComicById } from "@/lib/comics/queries";

function normalizeSeriesName(raw: string): string {
  return raw
    .replace(/\s*\(\d{4}(?:[-–]\d{4})?\)\s*$/g, "")
    .replace(/\s+Vol\.?\s*\d+\s*$/i, "")
    .trim();
}

function normalizeIssueVariants(raw: string): string[] {
  const clean = raw.trim().replace(/^#/, "");
  if (!clean) return [];
  const noLeadingZeros = clean.replace(/^0+/, "") || "0";
  return Array.from(new Set([clean, noLeadingZeros]));
}

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawIssueId = (
    searchParams.get("issueId") ||
    searchParams.get("issue_id") ||
    ""
  ).trim();
  const qSeries = (searchParams.get("series") || "").trim();
  const qIssueNumber = (searchParams.get("issueNumber") || "").trim().replace(/^#/, "");
  const qPubYearRaw = Number(searchParams.get("publicationYear") || 0);
  const qPubYear = Number.isFinite(qPubYearRaw) && qPubYearRaw > 1800 ? qPubYearRaw : 0;

  if (!rawIssueId) {
    return NextResponse.json({ error: "issueId is required" }, { status: 400 });
  }

  const cleanId = rawIssueId.replace(/^pc_/, "");
  const supabase = createAdminServerClient();

  const [rpcRes, mvRes, tlRpcRes, obsRes] = await Promise.all([
    supabase.rpc("get_issue_supply_tear_sheet", { p_issue_id: cleanId }),
    supabase
      .from("panel_profits_scarcity_roi_mv5")
      .select("*")
      .eq("issue_id", cleanId)
      .maybeSingle(),
    supabase.rpc("get_issue_price_vs_census_timeline", { p_issue_id: cleanId }),
    supabase
      .from("monthly_timeline_observations")
      .select("track_grade, observed_date, price_usd")
      .in("catalog_id", rawIssueId === cleanId ? [cleanId] : [rawIssueId, cleanId])
      .order("observed_date", { ascending: true })
      .limit(240),
  ]);

  let summary: Record<string, unknown> | null = null;
  let slots: unknown[] = [];
  let rpcWarning: string | null = null;
  let resolvedTimeline: unknown[] = (tlRpcRes.data as { timeline?: unknown[] } | null)?.timeline || [];

  const hydrateFromMvRow = async (mvRow: Record<string, unknown>, warningMsg: string | null) => {
    const resolvedId = String(mvRow.issue_id || cleanId);
    const [resolvedRpcRes, resolvedTlRes, slotRes] = await Promise.all([
      resolvedId !== cleanId
        ? supabase.rpc("get_issue_supply_tear_sheet", { p_issue_id: resolvedId })
        : Promise.resolve({ data: null, error: null }),
      resolvedId !== cleanId
        ? supabase.rpc("get_issue_price_vs_census_timeline", { p_issue_id: resolvedId })
        : Promise.resolve({ data: null, error: null }),
      supabase
        .from("panel_profits_cgc_115_slots_v5")
        .select("label_category, grade, graded_count")
        .eq("series", String(mvRow.series))
        .eq("issue_number", String(mvRow.issue_number))
        .eq("publication_year", Number(mvRow.publication_year)),
    ]);

    if (!resolvedRpcRes.error && resolvedRpcRes.data) {
      const payload = Array.isArray(resolvedRpcRes.data)
        ? resolvedRpcRes.data[0]
        : resolvedRpcRes.data;
      const candSummary = payload
        ? ((payload.summary ?? payload.issue ?? (payload.issue_id ? payload : null)) as Record<string, unknown> | null)
        : null;
      if (candSummary && candSummary.issue_id && (payload as { found?: boolean }).found !== false) {
        summary = candSummary;
        slots = (payload?.cgc_115_slots ?? payload?.census_slots ?? payload?.slots ?? []) as unknown[];
        if (resolvedTlRes.data && typeof resolvedTlRes.data === "object") {
          resolvedTimeline = (resolvedTlRes.data as { timeline?: unknown[] }).timeline || resolvedTimeline;
        }
        return;
      }
    }

    rpcWarning = warningMsg;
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
    slots = slotRes.data || [];
    if (resolvedTlRes.data && typeof resolvedTlRes.data === "object") {
      resolvedTimeline = (resolvedTlRes.data as { timeline?: unknown[] }).timeline || resolvedTimeline;
    }
  };

  const rpcPayload =
    !rpcRes.error && rpcRes.data
      ? Array.isArray(rpcRes.data)
        ? rpcRes.data[0]
        : rpcRes.data
      : null;
  const rpcSummary = rpcPayload
    ? ((rpcPayload.summary ?? rpcPayload.issue ?? (rpcPayload.issue_id ? rpcPayload : null)) as Record<
        string,
        unknown
      > | null)
    : null;

  if (
    rpcPayload &&
    (rpcPayload as { found?: boolean }).found !== false &&
    rpcSummary &&
    rpcSummary.issue_id
  ) {
    summary = rpcSummary;
    slots = (rpcPayload?.cgc_115_slots ?? rpcPayload?.census_slots ?? rpcPayload?.slots ?? []) as unknown[];
  } else if (mvRes.data) {
    await hydrateFromMvRow(
      mvRes.data as Record<string, unknown>,
      rpcRes.error?.message || "Loaded from MV5 fallback."
    );
  } else {
    // Fallback 1: match by market_asset_id (rawIssueId or pc_<cleanId>)
    const { data: assetMatch } = await supabase
      .from("panel_profits_scarcity_roi_mv5")
      .select("*")
      .or(`market_asset_id.eq.${rawIssueId},market_asset_id.eq.pc_${cleanId}`)
      .limit(1)
      .maybeSingle();

    if (assetMatch) {
      await hydrateFromMvRow(
        assetMatch as Record<string, unknown>,
        "Resolved via market_asset_id fallback."
      );
    } else {
      // Fallback 2: resolve ticker / slug via getComicById if series/issueNumber weren't passed or ID is a ticker
      let targetSeries = qSeries;
      let targetIssueNumber = qIssueNumber;
      let targetPubYear = qPubYear;
      let resolvedCanonicalId: string | null = null;

      if (!targetSeries || !targetIssueNumber || !/^(pc_)?\d+$/.test(rawIssueId)) {
        const comic = await getComicById(rawIssueId).catch(() => null);
        if (comic) {
          resolvedCanonicalId = String(comic.id || "");
          if (!targetSeries && comic.series) targetSeries = String(comic.series);
          if (!targetIssueNumber && comic.issue_number) {
            targetIssueNumber = String(comic.issue_number).replace(/^#/, "");
          }
          if (!targetPubYear && comic.publication_year) {
            targetPubYear = Number(comic.publication_year);
          }
        }
      }

      if (resolvedCanonicalId && resolvedCanonicalId !== cleanId) {
        const { data: canonicalMv } = await supabase
          .from("panel_profits_scarcity_roi_mv5")
          .select("*")
          .eq("issue_id", resolvedCanonicalId.replace(/^pc_/, ""))
          .maybeSingle();
        if (canonicalMv) {
          await hydrateFromMvRow(
            canonicalMv as Record<string, unknown>,
            "Resolved via canonical ticker lookup."
          );
        }
      }

      // Fallback 3: match by normalized (series, issue_number, publication_year)
      if (!summary && targetSeries && targetIssueNumber) {
        const cleanSeries = normalizeSeriesName(targetSeries);
        const issueCandidates = normalizeIssueVariants(targetIssueNumber);
        const seriesCandidates = Array.from(
          new Set([
            cleanSeries,
            cleanSeries.replace(/^The\s+/i, "").trim(),
          ].filter(Boolean))
        );

        let bestMatch: Record<string, unknown> | null = null;
        for (const sCandidate of seriesCandidates) {
          if (bestMatch) break;
          let query = supabase
            .from("panel_profits_scarcity_roi_mv5")
            .select("*")
            .ilike("series", sCandidate)
            .in("issue_number", issueCandidates);
          if (targetPubYear > 0) {
            query = query
              .gte("publication_year", targetPubYear - 1)
              .lte("publication_year", targetPubYear + 1);
          }
          const { data: seriesMatches } = await query
            .order("effective_cgc_total", { ascending: false, nullsFirst: false })
            .limit(5);
          if (seriesMatches && seriesMatches.length > 0) {
            bestMatch =
              (seriesMatches.find((r) => r.edition_scope === "DIRECT") as Record<string, unknown>) ||
              (seriesMatches[0] as Record<string, unknown>);
          }
        }

        // Broaden without year filter if year-window missed
        if (!bestMatch && targetPubYear > 0) {
          const { data: broadMatches } = await supabase
            .from("panel_profits_scarcity_roi_mv5")
            .select("*")
            .ilike("series", cleanSeries)
            .in("issue_number", issueCandidates)
            .order("effective_cgc_total", { ascending: false, nullsFirst: false })
            .limit(5);
          if (broadMatches && broadMatches.length > 0) {
            bestMatch =
              (broadMatches.find((r) => r.edition_scope === "DIRECT") as Record<string, unknown>) ||
              (broadMatches[0] as Record<string, unknown>);
          }
        }

        if (bestMatch) {
          await hydrateFromMvRow(
            bestMatch,
            "Resolved via (series, issue_number, publication_year) fallback."
          );
        }
      }
    }
  }

  if (!summary) {
    return NextResponse.json(
      { error: mvRes.error?.message || `Issue ${rawIssueId} not found.` },
      { status: 404 }
    );
  }

  const series = String(summary.series || "");
  const issueNumber = String(summary.issue_number || "");
  const pubYear = Number(summary.publication_year || 0);
  const marketAssetId = String(summary.market_asset_id || rawIssueId);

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
    timeline: resolvedTimeline,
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
