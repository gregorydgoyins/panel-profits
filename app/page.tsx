import { getCurrentUser, getUserCollections, getUserAllCollectionItems, getWatchlistItems } from "@/lib/account/queries";
import { calculateHoldingsSummary } from "@/lib/account/calculations";
import { getFeaturedUniverseComics } from "@/lib/dashboard/queries";
import { MarketUniverse } from "@/components/dashboard/market-universe";
import { MarketBarometerBar } from "@/components/dashboard/market-barometer-bar";
import { FeaturedComicUniverse } from "@/components/dashboard/featured-comic-universe";
import {
  SupplySpotlightSection,
  type SpotlightEditionItem,
  type SpotlightGradingItem,
} from "@/components/dashboard/SupplySpotlightSection";
import type { V5SupplyBadge } from "@/components/comics/comic-card";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { PriceIntelligenceCoverage } from "@/components/dashboard/price-intelligence-coverage";
import { CatalogEntrySurface } from "@/components/dashboard/catalog-entry-surface";
import { PlatformProvenance } from "@/components/dashboard/platform-provenance";
import { AuthenticatedSnapshot } from "@/components/dashboard/authenticated-snapshot";
import type { Metadata } from "next";
import { getPpcfCoverage } from "@/lib/ppcf/queries";
import { calculateMarketIndices } from "@/lib/market/indices";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 60;

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const adminSupabase = createAdminServerClient();

  const [
    featuredComics,
    ppcfCoverage,
    marketIndices,
    manifestRes,
    salesCountRes,
    gradingRes,
    editionRes,
  ] = await Promise.all([
    getFeaturedUniverseComics(18),
    getPpcfCoverage(),
    calculateMarketIndices(),
    adminSupabase
      .from("panel_profits_import_manifests_v5")
      .select("loaded_supply_rows, loaded_cgc_rows")
      .eq("status", "COMMITTED")
      .order("created_at_utc", { ascending: false })
      .limit(1)
      .maybeSingle(),
    adminSupabase
      .from("panel_profits_scarcity_roi_mv5")
      .select("issue_id", { count: "estimated", head: true })
      .not("latest_sale_date", "is", null),
    adminSupabase.rpc("screen_grading_arbitrage", { p_era: null, p_limit: 4 }),
    adminSupabase.rpc("screen_edition_mispricings", { p_era: null, p_limit: 4 }),
  ]);

  const rawGrading = Array.isArray(gradingRes.data)
    ? (gradingRes.data as Record<string, unknown>[])
    : [];
  const rawEdition = Array.isArray(editionRes.data)
    ? (editionRes.data as Record<string, unknown>[])
    : [];

  const featuredIds = featuredComics.flatMap((c) => {
    const idStr = String(c.id);
    const clean = idStr.replace(/^pc_/, "");
    return clean !== idStr ? [idStr, clean] : [idStr];
  });
  const spotlightIds = [
    ...rawGrading.map((r) => String(r.issue_id || "")),
    ...rawEdition.map((r) => String(r.variant_issue_id || "")),
  ].filter(Boolean);
  const allLookupIds = Array.from(new Set([...featuredIds, ...spotlightIds]));

  const mvLookupMap = new Map<string, Record<string, unknown>>();
  const coverLookupMap = new Map<string, string>();

  if (allLookupIds.length > 0) {
    const [mvBatchRes, cmBatchRes] = await Promise.all([
      adminSupabase
        .from("panel_profits_scarcity_roi_mv5")
        .select(
          "issue_id, market_asset_id, edition_scope, cgc_98_grade_yield_pct, edition_theoretical_98_pool, cover_url"
        )
        .in("issue_id", allLookupIds),
      spotlightIds.length > 0
        ? adminSupabase
            .from("comics_market")
            .select("asset_id, cover_url")
            .in(
              "asset_id",
              spotlightIds.flatMap((id) => [id, `pc_${id}`])
            )
        : Promise.resolve({ data: [] }),
    ]);

    for (const row of (mvBatchRes.data || []) as Record<string, unknown>[]) {
      const iid = String(row.issue_id || "");
      const maid = String(row.market_asset_id || "");
      if (iid) mvLookupMap.set(iid, row);
      if (maid) mvLookupMap.set(maid, row);
      if (row.cover_url && iid) coverLookupMap.set(iid, String(row.cover_url));
    }
    for (const cm of (cmBatchRes.data || []) as { asset_id: string; cover_url: string | null }[]) {
      if (cm.cover_url && cm.asset_id) {
        coverLookupMap.set(cm.asset_id, cm.cover_url);
        coverLookupMap.set(cm.asset_id.replace(/^pc_/, ""), cm.cover_url);
      }
    }
  }

  const v5SupplyMap: Record<string, V5SupplyBadge> = {};
  for (const comic of featuredComics) {
    const idStr = String(comic.id);
    const clean = idStr.replace(/^pc_/, "");
    const hit = mvLookupMap.get(idStr) || mvLookupMap.get(clean);
    if (hit) {
      v5SupplyMap[idStr] = {
        editionScope: String(hit.edition_scope || "DIRECT"),
        yieldPct:
          hit.cgc_98_grade_yield_pct !== null && hit.cgc_98_grade_yield_pct !== undefined
            ? Number(hit.cgc_98_grade_yield_pct)
            : null,
        pool98:
          hit.edition_theoretical_98_pool !== null && hit.edition_theoretical_98_pool !== undefined
            ? Number(hit.edition_theoretical_98_pool)
            : null,
      };
    }
  }

  const gradingItems: SpotlightGradingItem[] = rawGrading.map((r) => {
    const iid = String(r.issue_id || "");
    const mv = mvLookupMap.get(iid);
    return {
      issue_id: iid,
      series: String(r.series || ""),
      issue_number: String(r.issue_number || ""),
      publication_year: r.publication_year ? Number(r.publication_year) : null,
      era_name: r.era_name ? String(r.era_name) : null,
      edition_scope: String(r.edition_scope || "DIRECT"),
      cover_url:
        (r.cover_url ? String(r.cover_url) : null) || coverLookupMap.get(iid) || null,
      cgc_98_grade_yield_pct:
        r.cgc_98_grade_yield_pct !== null && r.cgc_98_grade_yield_pct !== undefined
          ? Number(r.cgc_98_grade_yield_pct)
          : null,
      edition_theoretical_98_pool:
        mv?.edition_theoretical_98_pool !== null && mv?.edition_theoretical_98_pool !== undefined
          ? Number(mv.edition_theoretical_98_pool)
          : null,
      net_98_grading_spread_usd:
        r.net_98_grading_spread_usd !== null && r.net_98_grading_spread_usd !== undefined
          ? Number(r.net_98_grading_spread_usd)
          : null,
      net_roi_pct:
        r.net_roi_pct !== null && r.net_roi_pct !== undefined ? Number(r.net_roi_pct) : null,
    };
  });

  const editionItems: SpotlightEditionItem[] = rawEdition.map((r) => {
    const iid = String(r.variant_issue_id || "");
    const mv = mvLookupMap.get(iid);
    return {
      variant_issue_id: iid,
      series: String(r.series || ""),
      issue_number: String(r.issue_number || ""),
      publication_year: r.publication_year ? Number(r.publication_year) : null,
      era_name: r.era_name ? String(r.era_name) : null,
      variant_edition_scope: String(r.variant_edition_scope || "NEWSSTAND"),
      cover_url: coverLookupMap.get(iid) || null,
      cgc_98_grade_yield_pct:
        mv?.cgc_98_grade_yield_pct !== null && mv?.cgc_98_grade_yield_pct !== undefined
          ? Number(mv.cgc_98_grade_yield_pct)
          : null,
      variant_theoretical_98_pool:
        r.variant_theoretical_98_pool !== null && r.variant_theoretical_98_pool !== undefined
          ? Number(r.variant_theoretical_98_pool)
          : null,
      variant_avg_98_price:
        r.variant_avg_98_price !== null && r.variant_avg_98_price !== undefined
          ? Number(r.variant_avg_98_price)
          : null,
      direct_avg_98_price:
        r.direct_avg_98_price !== null && r.direct_avg_98_price !== undefined
          ? Number(r.direct_avg_98_price)
          : null,
      supply_scarcity_multiple:
        r.supply_scarcity_multiple !== null && r.supply_scarcity_multiple !== undefined
          ? Number(r.supply_scarcity_multiple)
          : null,
    };
  });

  const marketMetrics = {
    totalAuthoritativeComics: ppcfCoverage.identityCount == null ? "Unavailable" : ppcfCoverage.identityCount.toLocaleString(),
    panelProfitsIndexed: ppcfCoverage.panelProfitsSourceLinkCount == null ? "Unavailable" : ppcfCoverage.panelProfitsSourceLinkCount.toLocaleString(),
    comicbaseEntities: ppcfCoverage.comicbaseSourceLinkCount == null ? "Unavailable" : ppcfCoverage.comicbaseSourceLinkCount.toLocaleString(),
    gcdBibliographicRecords: ppcfCoverage.gcdSourceLinkCount == null ? "Unavailable" : ppcfCoverage.gcdSourceLinkCount.toLocaleString(),
    baselinePricedRecords: ppcfCoverage.pricedCount == null ? "Unavailable" : ppcfCoverage.pricedCount.toLocaleString(),
    coverMigrationCoverage: "Live PPCF cover fields",
    v5SupplyIssues: manifestRes.data?.loaded_supply_rows
      ? Number(manifestRes.data.loaded_supply_rows).toLocaleString()
      : "341,596",
    v5CgcSlots: manifestRes.data?.loaded_cgc_rows
      ? Number(manifestRes.data.loaded_cgc_rows).toLocaleString()
      : "12,783,975",
    v5VerifiedSales:
      salesCountRes.count && salesCountRes.count >= 101005
        ? salesCountRes.count.toLocaleString()
        : "101,005",
  };

  let userCollections: any[] = [];
  let userCollectionItems: any[] = [];
  let userHoldingsSummary = null;
  let userWatchlist = { items: [] as any[], totalCount: 0 };

  if (user) {
    const [collections, collectionItems, watchlist] = await Promise.all([
      getUserCollections(),
      getUserAllCollectionItems(),
      getWatchlistItems({ limit: 8 }),
    ]);

    userCollections = collections;
    userCollectionItems = collectionItems;
    userHoldingsSummary = calculateHoldingsSummary(collectionItems);
    userWatchlist = watchlist;
  }

  return (
    <main className="w-full max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Authenticated User Snapshot Banner */}
      {user && userHoldingsSummary && (
        <AuthenticatedSnapshot
          user={user}
          collections={userCollections}
          recentItems={userCollectionItems}
          watchlistItems={userWatchlist.items}
          watchlistCount={userWatchlist.totalCount}
          holdingsSummary={userHoldingsSummary}
        />
      )}

      {/* 1. Market Universe Coverage */}
      <MarketUniverse metrics={marketMetrics} />

      {/* 2. Core Market Barometers & Health Indices */}
      <MarketBarometerBar indices={marketIndices} />

      {/* 3. Live Supply & Grading Arbitrage Spotlight */}
      <SupplySpotlightSection gradingItems={gradingItems} editionItems={editionItems} />

      {/* 4. Featured Comic Universe */}
      <FeaturedComicUniverse comics={featuredComics} v5SupplyMap={v5SupplyMap} />

      {/* 3. Catalog Entry Surface */}
      <CatalogEntrySurface />

      {/* 4. Price Intelligence Architecture */}
      <PriceIntelligenceCoverage />

      {/* 5. Platform Provenance Architecture */}
      <PlatformProvenance />
    </main>
  );
}
