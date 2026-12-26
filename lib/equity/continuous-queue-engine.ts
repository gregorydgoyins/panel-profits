/**
 * continuous-queue-engine.ts
 *
 * Verified continuous queue engine for the Equities Rail.
 * Streams strictly database-verified, $17.00+ periodical equities from
 * public.verified_equities (reconciled against pp_series_rows_full + GCD)
 * using dynamic row counts with zero hardcoded universe sizes or guessed years.
 */

import { createCleanReadOnlyServerClient } from "@/lib/supabase/admin";
import { formatComicEquityTicker } from "./ticker-formatting";
import { resolveProductionAge } from "./ticker-utils";
import { resolveHistoricalKeyBadge } from "./significance-classifier";
import type { SovereignEquityItem } from "./canonical-equities";

export const QUEUE_BLOCK_SIZE = 2000;
export const RAIL_MIN_FMV_USD = 17.0;

export interface QueueBlockResult {
  items: SovereignEquityItem[];
  blockIndex: number;
  blockOffset: number;
  nextOffset: number;
  totalEligible: number;
  totalInBlock: number;
  eraTotals: Record<string, number>;
  scarcityTotals: Record<string, number>;
}

interface CachedBlock {
  blockIndex: number;
  eraKey: string;
  items: SovereignEquityItem[];
  cachedAt: number;
}

interface CachedCount {
  count: number;
  cachedAt: number;
}

const blockCache = new Map<string, CachedBlock>();
const countCache = new Map<string, CachedCount>();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function resolveEra(
  year: number | null | undefined,
  originEra?: string | null,
  series?: string | null,
  issue?: string | null
): string {
  if (year && year >= 1897 && year <= 2030) {
    const calculated = resolveProductionAge(year, { series, issue });
    if (calculated && calculated !== "unknown") return calculated.toLowerCase();
  }
  if (originEra && originEra.trim()) {
    return originEra.toLowerCase().replace(/_age$/, "").replace(/\s+age$/, "").replace("post-modern", "postmodern");
  }
  return "unknown";
}

function verifyCoverUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (
    !trimmed ||
    trimmed.includes("files1.comics.org") ||
    trimmed.includes("/w400/526.jpg") ||
    (trimmed.includes("images.pricecharting.com") && trimmed.endsWith("/240.jpg")) ||
    trimmed.includes("svg") ||
    trimmed.startsWith("data:image/svg")
  ) {
    return null;
  }
  if (trimmed.includes("wikia.nocookie.net") || trimmed.includes("fandom.com")) {
    return trimmed.replace(/\/revision\/latest\/scale-to-width-down\/\d+/, "/revision/latest");
  }
  return trimmed;
}

function mapDbRow(r: any, idx: number, offset: number, blockIndex: number): SovereignEquityItem {
  const parsedYear =
    r.publication_year != null && Number.isFinite(Number(r.publication_year))
      ? Number(r.publication_year)
      : null;
  const validYear = parsedYear && parsedYear >= 1897 && parsedYear <= 2030 ? parsedYear : null;
  const eraKey = resolveEra(validYear, r.production_age || r.origin_era, r.series, r.issue_number);
  const rawFmv = r.fmv_usd != null && !isNaN(Number(r.fmv_usd)) ? Number(r.fmv_usd) : null;
  const cover = verifyCoverUrl(r.cover_url);
  const ticker = formatComicEquityTicker(r.series, r.issue_number);
  const rawDelta =
    r.delta_percent != null && !isNaN(Number(r.delta_percent)) ? Number(r.delta_percent) : null;
  // Never surface the legacy 0.45 placeholder delta stamp
  const deltaPercent = rawDelta === 0.45 ? null : rawDelta;
  const referenceGrade = r.reference_grade ? String(r.reference_grade).trim() : null;
  const keyBadge = resolveHistoricalKeyBadge(r.series, r.issue_number);
  const exactIssueId =
    r.source_product_id && String(r.source_product_id).trim()
      ? String(r.source_product_id).trim()
      : String(r.id);
  const verifiedPublisher =
    r.publisher && String(r.publisher).trim() && String(r.publisher).trim().toLowerCase() !== "independent"
      ? String(r.publisher).trim()
      : null;

  return {
    id: r.id || `block-${blockIndex}-${idx}`,
    seatNumber: offset + idx + 1,
    seatType: "PRIMARY_DOMESTIC",
    ticker,
    series: r.series,
    issueNumber: r.issue_number || "1",
    title: r.variant
      ? `${r.series} #${r.issue_number || "1"} [${r.variant}]`
      : r.title || `${r.series} #${r.issue_number || "1"}`,
    originEra: eraKey.toUpperCase(),
    productionAge: eraKey,
    lineage: verifiedPublisher ? `${verifiedPublisher} Verified Constituent` : "Verified Constituent",
    referenceGrade,
    referenceFmvUsd: rawFmv ?? 0,
    priceFormatted:
      rawFmv != null
        ? `$${rawFmv.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : "—",
    deltaPercent,
    status: r.status || "ACTIVE",
    coverUrl: cover,
    canonicalIssueId: exactIssueId,
    year: validYear,
    publisher: verifiedPublisher,
    variant: r.variant || null,
    keyBadge,
    marketClass: r.market_class || null,
  };
}

/**
 * Dynamically queries the exact count of verified, $17+ ACTIVE equities in Supabase.
 * Zero hardcoded catalog totals.
 */
export async function getVerifiedRailCount(era?: string): Promise<number> {
  const eraKey = (era || "all").toLowerCase().trim();
  const cached = countCache.get(eraKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.count;
  }

  try {
    const db = createCleanReadOnlyServerClient();
    let q = db
      .from("verified_equities")
      .select("id", { count: "exact", head: true })
      .eq("status", "ACTIVE")
      .gte("fmv_usd", RAIL_MIN_FMV_USD)
      .not("publication_year", "is", null)
      .not("cover_url", "is", null)
      .neq("cover_url", "");

    if (eraKey !== "all") {
      q = q.eq("production_age", eraKey);
    }

    const { count, error } = await q;
    if (!error && typeof count === "number" && count >= 0) {
      countCache.set(eraKey, { count, cachedAt: Date.now() });
      return count;
    }
  } catch (err) {
    console.warn("Notice counting verified_equities rail rows:", err);
  }
  return cached?.count ?? 0;
}

/**
 * Loads a verified queue block from Supabase public.verified_equities.
 * Strictly enforces status='ACTIVE', fmv_usd >= 17.00, verified cover, and verified year.
 */
async function loadQueueBlock(blockIndex: number, era?: string): Promise<SovereignEquityItem[]> {
  const eraKey = (era || "all").toLowerCase().trim();
  const cacheKey = `${blockIndex}:${eraKey}`;
  const existing = blockCache.get(cacheKey);
  if (existing && Date.now() - existing.cachedAt < CACHE_TTL_MS) {
    return existing.items;
  }

  const offset = blockIndex * QUEUE_BLOCK_SIZE;
  let items: SovereignEquityItem[] = [];

  try {
    const db = createCleanReadOnlyServerClient();
    let query = db
      .from("verified_equities")
      .select(
        "id, source_product_id, series, issue_number, title, publication_year, publisher, fmv_usd, price_formatted, cover_url, ticker, origin_era, production_age, reference_grade, gregory_score, delta_percent, variant, market_class, status"
      )
      .eq("status", "ACTIVE")
      .gte("fmv_usd", RAIL_MIN_FMV_USD)
      .not("publication_year", "is", null)
      .not("cover_url", "is", null)
      .neq("cover_url", "")
      .not("cover_url", "like", "%files1.comics.org%")
      .not("cover_url", "like", "%/w400/526.jpg%");

    if (eraKey !== "all") {
      query = query.eq("production_age", eraKey);
    }

    const { data, error } = await query
      .order("publication_year", { ascending: true })
      .order("id", { ascending: true })
      .range(offset, offset + QUEUE_BLOCK_SIZE - 1);

    if (!error && data) {
      items = data
        .map((r, idx) => mapDbRow(r, idx, offset, blockIndex))
        .filter((item) => Boolean(item.coverUrl) && item.referenceFmvUsd >= RAIL_MIN_FMV_USD && item.year != null);
    }
  } catch (pgErr) {
    console.warn("Notice loading verified queue block from postgres:", pgErr);
  }

  blockCache.set(cacheKey, {
    blockIndex,
    eraKey,
    items,
    cachedAt: Date.now(),
  });

  return items;
}

/**
 * Main public entrypoint: Stream a verified window across active $17+ rail equities.
 */
export async function getContinuousQueueSlice(
  offset = 0,
  limit = 80,
  era?: string
): Promise<QueueBlockResult> {
  const totalEligible = await getVerifiedRailCount(era);
  if (totalEligible === 0) {
    return {
      items: [],
      blockIndex: 0,
      blockOffset: 0,
      nextOffset: 0,
      totalEligible: 0,
      totalInBlock: 0,
      eraTotals: {},
      scarcityTotals: { mythic: 0, legendary: 0, epic: 0, rare: 0, uncommon: 0, common: 0 },
    };
  }

  const safeOffset = ((Math.floor(offset) % totalEligible) + totalEligible) % totalEligible;
  const totalBlocks = Math.max(1, Math.ceil(totalEligible / QUEUE_BLOCK_SIZE));
  const blockIndex = Math.floor(safeOffset / QUEUE_BLOCK_SIZE) % totalBlocks;
  const blockOffset = safeOffset % QUEUE_BLOCK_SIZE;

  let candidateItems = await loadQueueBlock(blockIndex, era);
  if (candidateItems.length === 0 && blockIndex !== 0) {
    candidateItems = await loadQueueBlock(0, era);
  }

  const poolLength = Math.max(candidateItems.length, 1);
  const effectiveOffset = blockOffset % poolLength;

  let slice = candidateItems.slice(effectiveOffset, effectiveOffset + limit);
  if (slice.length < limit && candidateItems.length > 0 && totalBlocks > 1) {
    const needed = limit - slice.length;
    const nextBlockIndex = (blockIndex + 1) % totalBlocks;
    const nextBlockItems = await loadQueueBlock(nextBlockIndex, era);
    if (nextBlockItems.length > 0) {
      slice = [...slice, ...nextBlockItems.slice(0, needed)];
    }
  }

  const eraTotals: Record<string, number> = {};
  const scarcityTotals: Record<string, number> = {
    mythic: 0,
    legendary: 0,
    epic: 0,
    rare: 0,
    uncommon: 0,
    common: 0,
  };

  for (const item of candidateItems) {
    const e = item.productionAge || "unknown";
    eraTotals[e] = (eraTotals[e] || 0) + 1;
    const fmv = item.referenceFmvUsd || 0;
    if (fmv >= 50000) scarcityTotals.mythic++;
    else if (fmv >= 15000) scarcityTotals.legendary++;
    else if (fmv >= 4000) scarcityTotals.epic++;
    else if (fmv >= 1000) scarcityTotals.rare++;
    else if (fmv >= 300) scarcityTotals.uncommon++;
    else scarcityTotals.common++;
  }

  const nextOffset = (safeOffset + slice.length) % totalEligible;

  return {
    items: slice,
    blockIndex,
    blockOffset: effectiveOffset,
    nextOffset,
    totalEligible,
    totalInBlock: candidateItems.length,
    eraTotals,
    scarcityTotals,
  };
}
