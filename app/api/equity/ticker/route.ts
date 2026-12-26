import { NextResponse } from "next/server";
import {
  getContinuousQueueSlice,
  getVerifiedRailCount,
  RAIL_MIN_FMV_USD,
} from "@/lib/equity/continuous-queue-engine";
import { formatComicEquityTicker } from "@/lib/equity/ticker-formatting";
import {
  resolveHistoricalKeyBadge,
  resolveHistoricalScarcityTier,
  resolveHistoricalMarketClass,
} from "@/lib/equity/significance-classifier";
import type { EquityItem, EquityResponse } from "@/lib/equity/ticker-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limitParam = Math.min(Math.max(parseInt(searchParams.get("limit") || "80", 10), 10), 200);
  const offsetParam = Math.max(0, parseInt(searchParams.get("offset") || "0", 10) || 0);
  const eraParam = searchParams.get("era") || undefined;
  const randomStart = searchParams.get("randomStart") === "1" || searchParams.get("reload") === "1";

  let effectiveOffset = offsetParam;
  if (randomStart) {
    const dynamicTotal = await getVerifiedRailCount(eraParam);
    const totalChunks = Math.max(1, Math.floor(dynamicTotal / 260));
    const randomChunk = Math.floor(Math.random() * totalChunks);
    effectiveOffset = randomChunk * 260;
  }

  const queueResult = await getContinuousQueueSlice(effectiveOffset, limitParam, eraParam);
  const baseItems = queueResult.items;

  // Strict verification gate: verified photographic cover, verified publication year, and >= $17.00 rail floor
  const validBaseItems = baseItems.filter((item) => {
    if (!item.coverUrl) return false;
    if (item.coverUrl.includes("svg") || item.coverUrl.startsWith("data:image/svg")) return false;
    if (item.year == null) return false;
    if ((item.referenceFmvUsd ?? 0) < RAIL_MIN_FMV_USD) return false;
    return true;
  });

  const formattedItems: EquityItem[] = validBaseItems.map((item, idx) => {
    const eraKey = (item.productionAge || item.originEra || "unknown")
      .toLowerCase()
      .replace(/_age$/, "")
      .replace(/\s+age$/, "")
      .replace("post-modern", "postmodern");

    const itemGrade = item.referenceGrade ? String(item.referenceGrade).trim() : null;

    // Strict Sovereign Constitutional Gating:
    // Direct universal blue-label 9.8 CE70 constituent (zero variants/reprints/newsstands).
    const isTrulySovereign =
      itemGrade === "9.8" &&
      !item.variant &&
      (item.marketClass === "SOV" ||
        Boolean((item as any).isSovereign === true) ||
        (String(item.id).startsWith("seat-") && (item as any).seatNumber <= 70));

    // Canonical Market Security Class Legend (lib/equity/ticker-constants.ts):
    // - SOV: Direct universal blue-label 9.8 CE70 constituent
    // - PREMIUM: $45.00+
    // - STD: $25.00 – $44.99
    // - OTC: $17.00 – $24.99
    const keyBadge = item.keyBadge || resolveHistoricalKeyBadge(item.series, item.issueNumber);
    const tier = resolveHistoricalScarcityTier({
      year: item.year,
      era: eraKey,
      keyBadge,
      isSovereign: isTrulySovereign,
      variant: item.variant,
    });
    const marketClass = resolveHistoricalMarketClass({
      isSovereign: isTrulySovereign,
      fmv: item.referenceFmvUsd,
      keyBadge,
      year: item.year,
      era: eraKey,
      variant: item.variant,
    });
    const effectiveAssetClass = isTrulySovereign ? "SOV" : marketClass;

    const canonicalTicker = formatComicEquityTicker(item.series, item.issueNumber);
    // Always route to the exact verified issue ID (never a colliding 5-char ticker)
    const exactDetailId = item.canonicalIssueId || item.id;

    const vLower = (item.variant || "").toLowerCase();
    const editionForm = vLower.includes("newsstand")
      ? "NEWSSTAND"
      : vLower.includes("print")
      ? "REPRINT"
      : item.variant
      ? "VARIANT"
      : "DIRECT";

    return {
      entryId: `eq-${item.id || idx}`,
      coverImageUrl: item.coverUrl,
      pricing: {
        fmv_usd: item.referenceFmvUsd,
        grade: itemGrade,
        delta_24: item.deltaPercent ?? null,
        delta_30: null,
        delta_90: null,
        asset_class: effectiveAssetClass,
      },
      identity: {
        assetId: canonicalTicker,
        productName: item.variant
          ? `${item.series} #${item.issueNumber} [${item.variant}]`
          : `${item.series} #${item.issueNumber}`,
        year: item.year ?? null,
        publisher: item.publisher || "",
        variant: item.variant || null,
        productionAge: eraKey,
        scarcityTier: tier,
        detailUrl: `/comics/${encodeURIComponent(exactDetailId)}`,
        assetClass: effectiveAssetClass,
        marketPriceClass: marketClass,
        isSovereign: isTrulySovereign,
        certificationState: isTrulySovereign ? "SOVEREIGN_BLUE_LABEL" : "OBSERVED",
        editionForm,
        coverVerified: Boolean(item.coverUrl),
        yearDivergence: false,
        coverSuppressReason: null,
        identityConfidence: isTrulySovereign ? 100 : (item as any).identityConfidence ?? null,
        quarantined: false,
        writer: (item as any).writer || (item as any).creators || null,
        penciler: (item as any).penciler || null,
        keyBadge: keyBadge || (item as any).keyBadge || null,
        genre: (item as any).genre || null,
      },
    };
  });

  const response: EquityResponse = {
    surface: "EQUITY",
    tickId: Math.floor(Date.now() / 30000),
    marketRegime: null,
    showing: formattedItems.length,
    totalEligible: queueResult.totalEligible,
    totalInQueue: queueResult.totalInBlock,
    offset: effectiveOffset,
    nextOffset: queueResult.nextOffset,
    hasMore: queueResult.totalEligible > formattedItems.length,
    items: formattedItems,
    eraTotals: queueResult.eraTotals,
    scarcityTotals: queueResult.scarcityTotals,
  };

  return NextResponse.json(response, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
