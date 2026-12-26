import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import dynamicImport from "next/dynamic";
import { getComicById } from "@/lib/comics/queries";
import { getCurrentUser, getComicUserStatus } from "@/lib/account/queries";
import { PricingDossier } from "@/components/comics/pricing-dossier";
import { SupplyTearSheet } from "@/components/SupplyTearSheet";
import { displayIssue, displaySeries, formatIssueNumber, formatSeriesIssue, isCollectedEditionRecord } from "@/lib/comics/display";
import { isEuropeanBdAlbum, formatConditionGrade } from "@/lib/comics/grade-nomenclature";
import { getComicCoverEvidence } from "@/lib/comics/covers";
import { getComicCensusDossier } from "@/lib/comics/census";
import { computeFloatProfile, deriveSupplyFloat, documentedIndustryAvgPrintRun, loadPrintRun, loadSupplyEstimate } from "@/lib/equity/float-model";
import { resolveIssueDebuts } from "@/lib/wiki/debut-resolver";
import { getAuthoritativeCover } from "@/lib/comics/cover-authority";
import { getSoldListings, getVerifiedSaleCounts, auditSoldListings, primeSoldListings, getGradeSalesStats } from "@/lib/pricing/sold-listings";
import { getBookFloat, getGradePeers } from "@/lib/supabase/market-db";
import { computeGradeArbitrage, gradeArbitrageThesis } from "@/lib/pricing/grade-arbitrage";
import GradeArbitrageCharts from "@/components/detail/equity/GradeArbitrageCharts";
import { coverSourceContradictsPublisher } from "@/lib/comics/cover-trust";
import { resolveAuthoritativePublisher } from "@/lib/comics/publisher-authority";
import { formatComicEquityTicker } from "@/lib/equity/ticker-formatting";
import { parseComicSlug } from "@/lib/equity/slug";
import { GcdBibliographicDossier } from "@/components/comics/gcd-bibliographic-dossier";
import { AtomicVariantsAndInternationalMatrix } from "@/components/comics/atomic-variants-and-international-matrix";
import { BlendedHoldingDossier } from "@/components/comics/blended-holding-dossier";
import { findComicBaseVideoForComic } from "@/lib/video/comicbase-archive";
import { ComparativePriceMatrix } from "@/components/comics/comparative-price-matrix";
import { getGcdRelationalData, SSB01_CANONICAL_VARIANTS, ASM01_1963_CANONICAL_VARIANTS } from "@/lib/comics/gcd-relational-service";
import AuctionHistoryCard from "@/components/detail/equity/AuctionHistoryCard";
import HeroSection from "@/components/detail/equity/HeroSection";
import { MobileQuickVerdictBar } from "@/components/detail/equity/MobileQuickVerdictBar";
import NewsPanel from "@/components/detail/equity/NewsPanel";
import type { DetailResponse, MarketMathData, TemporalMemory } from "@/components/detail/equity/types";
import { getEraColors, getScarcityColors, type ScarcityTier } from "@/lib/design-system/colors";
import { panelProfitsGrades } from "@/lib/pricing/source-ladder";
import { buildComicPriceHistory, normalizeGradeLabel } from "@/lib/pricing/historical-chronology";
import { resolvePriceTier, isDirectEdition, PREMIUM_MIN_PRICE } from "@/lib/pricing/market-tiers";
import { resolveProductionAge } from "@/lib/equity/ticker-utils";
import StorySummaryCard from "@/components/detail/equity/StorySummaryCard";
import { VersusMatchupWidget } from "@/components/versus/VersusMatchupWidget";
import { resolveConstellationNode, calculateConstellationEquilibrium } from "@/lib/pricing/financial-constellation-engine";
import { executeSovereignPricingEngine, type SovereignMonthlySnapshot, type CanonicalGrade } from "@/lib/pricing/sovereign-equity-pricing-engine";
import { calculateCanonicalUnderwriting } from "@/lib/pricing/canonical-underwriting-core";
import { Suspense } from "react";
import { resolveGcdStoryDossier } from "@/lib/comics/gcd-story-service";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { getGpaValuationLadder } from "@/lib/gpa/queries";
import { findCe70Dossier } from "@/lib/wiki/ce70-dossier-lookup";
import { buildOptionChainFromUnderlying } from "@/lib/assets/option-chain";
import { GAME_DESIGN, type LiquidityState } from "@/lib/assets/canon-params";
import OptionChainTable from "@/components/detail/equity/OptionChainTable";

// Lazy-load heavy analytical terminals and chart sections
const TopChartSection = dynamicImport(() => import("@/components/detail/equity/TopChartSection"), {
  loading: () => <div className="h-96 w-full animate-pulse rounded-lg bg-white/5 border border-white/10" />,
});
const VideoIntelligenceCard = dynamicImport(() => import("@/components/comics/video-intelligence-card").then(mod => mod.VideoIntelligenceCard), {
  loading: () => <div className="h-48 w-full animate-pulse rounded-lg bg-white/5 border border-white/10" />,
});
const InstitutionalStrategyDossier = dynamicImport(() => import("@/components/detail/equity/InstitutionalStrategyDossier"), {
  loading: () => <div className="h-64 w-full animate-pulse rounded-lg bg-white/5 border border-white/10" />,
});
const FinancialConstellationTerminal = dynamicImport(() => import("@/components/detail/equity/FinancialConstellationTerminal"), {
  loading: () => <div className="h-64 w-full animate-pulse rounded-lg bg-white/5 border border-white/10" />,
});
const FundamentalValuationHub = dynamicImport(() => import("@/components/detail/equity/FundamentalValuationHub"), {
  loading: () => <div className="h-96 w-full animate-pulse rounded-lg bg-white/5 border border-white/10" />,
});

import CensusBanner from "@/components/detail/equity/CensusBanner";
import { loadEditionPopulationModel, type EditionPopulationModel } from "@/lib/market-evidence/edition-population";
import TradingTriGlyph from "@/components/detail/equity/TradingTriGlyph";
import { getShocks } from "@/lib/assets/shocks";
import { comicNewsPressure } from "@/lib/assets/comic-pressure";
import SubscriberTierBar from "@/components/detail/equity/SubscriberTierBar";
import { SubscriberTierProvider, TierGate } from "@/components/detail/equity/subscriber-tier-context";
import { MultiPerspectivePanel, type PerspectiveData } from "@/components/detail/shared/MultiPerspectivePanel";
import { InspectableProvenancePanel, type ProvenanceClaim } from "@/components/detail/shared/InspectableProvenancePanel";
import VideoPanel from "@/components/detail/equity/VideoPanel";
import PublisherProfileCard from "@/components/detail/equity/PublisherProfileCard";
import EraInsightCard from "@/components/detail/equity/EraInsightCard";
import DataFreshnessCard from "@/components/detail/equity/DataFreshnessCard";
import SeriesRankPanel from "@/components/detail/equity/SeriesRankPanel";
import RunHighlightsPanel from "@/components/detail/equity/RunHighlightsPanel";
import TemporalMemoryPanel from "@/components/detail/equity/TemporalMemoryPanel";
import CreatorsPanel from "@/components/detail/equity/CreatorsPanel";
import SeriesInfoPanel from "@/components/detail/equity/SeriesInfoPanel";
import DetailTabs from "@/components/detail/equity/DetailTabs";
import { InvestopediaDueDiligence } from "@/components/comics/investopedia-due-diligence";
import { AssetClassesMatrix } from "@/components/equity/asset-classes-matrix";

import { DealerQuotesCard } from "@/components/comics/dealer-quotes-card";
import type { TranslatedComicPricing } from "@/lib/pricing/pricecharting-adapter";
import { loadStoredTimeline } from "@/lib/pricing/stored-timeline";
import { buildPriceLadder, enforceMonotonicLattice, ladderPrices, normalizeLadderGrade, selectCe70QualifyingGrade, type CompSale } from "@/lib/pricing/price-ladder";
import { computeComicSignal, pickRatedRung, signalBadgeClass } from "@/lib/signals/comic-signal";
import { gradingSubmissionCost, breakevenSalePrice, marginOfSafetyPct as coreMarginOfSafety } from "@/lib/pricing/canonical-underwriting-core";
import { MarketTruthPanel } from "@/components/detail/shared/MarketTruthPanel";
import { ProvenanceLedger } from "@/components/detail/shared/ProvenanceLedger";
import { SalesProvenanceAuditCard } from "@/components/detail/equity/SalesProvenanceAuditCard";
import { loadCensusScarcityTier, resolveUnifiedScarcityTier } from "@/lib/equity/census-scarcity";
import { dailyLastPoints, priceChangeByDays } from "@/lib/comics/chart-model";
import {
  toSaleList, lastSale, countSalesByGrade, latestSnapshotDate, delta24hPct, ppSpreadAnchors,
  censusNinePlus, buildCompleteness, buildProvenanceLedger, buildQuote, pickQuoteGrade,
  sanitizeVenue,
  type SaleRow, type SnapshotObservation, type ExecutionQuote,
} from "@/lib/comics/detail-model";
import { verifyComicIntegrity } from "@/lib/comics/integrity-guard";
import { fetchPriceChartingApiProduct } from "@/lib/pricecharting/api-product";
import { fetchPriceChartingFullPage, reconcileGradeLattice } from "@/lib/pricecharting/page-extractor";
import { fetchLivePriceChartingTimeline } from "@/lib/pricing/pricecharting-live-scraper";

export const revalidate = 300;

interface ComicDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: ComicDetailPageProps) {
  const { id } = await params;
  const comic = await getComicById(id).catch(() => null);
  if (!comic) {
    return {
      title: "Comic Detail | Panel Profits — Autonomous Comic Equity Exchange",
      description: "Autonomous comic equity valuation, verified auction comps, CGC census analytics, and sovereign underwriting.",
    };
  }
  const series = comic.series || comic.title || "Comic";
  const issue = formatIssueNumber(comic.issue_number);
  const rawVariant = (comic as any).variant || comic.cover_variant || comic.direct_or_variant || "";
  const isDefaultDirect = ["direct", "base", "regular"].includes(String(rawVariant).toLowerCase().trim());
  const variant = rawVariant && !isDefaultDirect ? ` (${rawVariant})` : "";
  const year = comic.publication_year ? ` (${comic.publication_year})` : "";
  if (isCollectedEditionRecord(comic)) {
    const editionName = comic.title || `${series}${issue ? ` ${issue}` : ""}${variant}${year}`;
    return {
      title: `${editionName} — Non-Periodical Collected Edition | Panel Profits`,
      description: `${editionName} is a non-periodical collected edition excluded from active exchange trading and CGC grading.`,
    };
  }
  const isSsb01 = comic.id === "2412811" || id.toUpperCase() === "SSB01";
  const canonicalSlug = isSsb01 ? "SSB01" : (comic as any).ticker || comic.id;
  const canonicalUrl = `https://comicbookstockexchange.com/comics/${canonicalSlug}`;
  const fmv = Number(comic.pp_grade_9_8_price || comic.baseline_grade_9_8_value || 0);
  const fmvText = fmv > 0 ? ` CGC 9.8 FMV $${fmv.toFixed(2)},` : "";
  const cgcTotal = Number((comic as any).cgc_total || 0);
  const cgcText = cgcTotal > 0 ? ` ${cgcTotal.toLocaleString()} certified CGC slabs,` : "";
  const publisher = comic.publisher || "Marvel Comics";
  const isEuAlbum = isEuropeanBdAlbum(publisher, cgcTotal);
  const titleSuffix = isEuAlbum
    ? "EU BD FMV & Auction Comps"
    : fmv > 0
    ? "CGC 9.8 FMV, Census & Comps"
    : "FMV, CGC Census & Comps";
  const title = `${series} ${issue}${variant}${year} — ${titleSuffix} | Panel Profits`;
  const description = `Verified secondary-market comp ledger,${fmvText}${cgcText} Diamond print run float analysis, creator provenance, and institutional underwriting for ${series} ${issue}${variant}${year} (${publisher}).`;
  const ogImageUrl = `https://comicbookstockexchange.com/api/og/issue/${comic.id}`;
  const coverImage =
    ogImageUrl ||
    comic.cover_url ||
    (isSsb01
      ? "https://static.wikia.nocookie.net/marveldatabase/images/9/99/Silver_Surfer_Black_Vol_1_1.jpg"
      : undefined);

  return {
    title,
    description,
    keywords: [
      `${series} ${issue}`,
      `${series} ${issue} value`,
      `${series} ${issue} CGC 9.8`,
      `${series} ${issue} price guide`,
      series,
      publisher,
      ...(isSsb01 ? ["Donny Cates", "Tradd Moore", "Knull", "Silver Surfer Black #1", "SSB01"] : []),
      "CGC census",
      "comic book valuation",
      "Panel Profits",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Panel Profits — Autonomous Comic Equity Exchange",
      type: "website",
      images: coverImage
        ? [
            {
              url: coverImage,
              alt: `${series} ${issue}${variant} Cover Art`,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: coverImage ? [coverImage] : undefined,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

function formatPrinting(value: string | number | null): string {
  if (value === null || value === undefined || value === "") return "1st Printing";
  const raw = String(value).trim();
  if (!/^\d+$/.test(raw)) return /printing/i.test(raw) ? raw : `${raw} Printing`;
  const n = Number(raw);
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? "th"
    : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
  return `${n}${suffix} Printing`;
}

export default async function ComicDetailPage({ params }: ComicDetailPageProps) {
  const { id } = await params;

  // 1985 Transformers #4 alias redirect if user lands on 2024 Skybound reprint or typo hash
  if (
    id === "c2fd6ba5cc9177887397a07fb5c804b7eb1cdc7c33c8ab51dada672679073c2" ||
    id === "f461f722956cfb813b19b7a421b44ec74a9eb492211ea7c6999a36f6d0f666f3" ||
    id.startsWith("f461f722956")
  ) {
    redirect("/comics/f461f7228539e44876fde6b1e331bda11357a7556b13bafd28afd5cdab5add12");
  }

  // TMNT The Last Ronin Lost Day Special #1 alias redirect if user lands on OCR typo hash
  if (id === "71d3934cef37bf272f668bc5c9d4bcccbcaa347c3bf2f3d3b0c9541783433792") {
    redirect("/comics/71d3934caf37bf272f668bc5c9d4bcecbcee347e3bf2f3d3b0c954f783433792");
  }

  // Fantastic Four Annual #7 typo redirect if user lands on OCR typo hash
  if (
    id === "9eba4562c5d04bbacb9c33d4c073d25901cf87cda8d1531b7f4bdd3cc21a1390" ||
    id.startsWith("9eba4562c5")
  ) {
    redirect("/comics/9eba4562c6d04bbacb9e33d4c073d25901ef87ede8d1631b7f4bdd3ce21a1390");
  }

  // Spawn #300 (4th Printing) alias redirect for variant prefix or OCR typo hash
  const CANONICAL_SPAWN_300_4TH_PRINT = "9100cedb288d14d461a02acb8fe23bc9d8bb2fbbbea33455e3996ada7fe4d562";
  if (
    id !== CANONICAL_SPAWN_300_4TH_PRINT &&
    (id.includes("9100c0db") ||
      id.includes("9100cedb") ||
      id.includes("9100ccdb") ||
      (id.startsWith("var-prt4") && id.includes("33455")))
  ) {
    redirect(`/comics/${CANONICAL_SPAWN_300_4TH_PRINT}`);
  }

  let comic = null;
  let user = null;

  try {
    [comic, user] = await Promise.all([
      getComicById(id),
      getCurrentUser().catch(() => null),
    ]);
  } catch (err) {
    console.error("Error loading comic detail base record:", err);
  }

  if (!comic) {
    // Graceful routing fallback: redirect to catalog search query so user never sees 'Record Not Found'
    redirect(`/comics?q=${encodeURIComponent(id)}`);
  }

  if (isCollectedEditionRecord(comic)) {
    const editionLabel = comic.title || formatSeriesIssue(comic.series, comic.issue_number);
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-amber-500/40 bg-[#0d1118] p-8 text-center space-y-4 shadow-[0_0_24px_rgba(245,158,11,0.12)]">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-950/50 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.18em] text-amber-300">
            NON-PERIODICAL COLLECTED EDITION
          </div>
          <h1 className="text-2xl font-semibold text-slate-100">{editionLabel}</h1>
          <p className="text-sm leading-6 text-slate-300 max-w-xl mx-auto">
            Non-Periodical Collected Edition — Excluded from Active Exchange &amp; CGC Grading.
            Trade paperbacks, hardcovers, omnibuses, graphic novels, and compendiums are outside the nine-era periodical supply model, CGC 9.8 grading hurdles, and Black-Scholes options chains.
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/comics"
              className="rounded-lg border border-cyan-500/50 bg-cyan-950/50 px-4 py-2 text-xs font-mono uppercase tracking-wider text-cyan-200 hover:bg-cyan-900/60 transition-colors"
            >
              Browse Periodical Catalog
            </Link>
            <Link
              href="/screeners"
              className="rounded-lg border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-mono uppercase tracking-wider text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Supply Screeners
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Canonical redirection: outward-facing URLs use ticker (e.g. /comics/BGN01 or /comics/ACT01)
  // Internal database IDs/hashes are resolved and masked
  const canonicalTicker = (comic.panel_profits_data as any)?.ticker || (comic as any).ticker || formatComicEquityTicker(comic.series, comic.issue_number);
  const targetSlug = canonicalTicker ? canonicalTicker.replace(/^\$/, "") : comic.id;
  const currentClean = id.trim().replace(/^\$/, "");

  // A record id (hex/uuid or PriceCharting number) names exactly one stored comic. A ticker does not
  // (Batman #30 has dozens of records), so never redirect a record id to its ticker.
  // Explicit delimited slugs (e.g. XMN-V1-1 or XMN-V1-11) are unambiguous and must not be redirected to ambiguous legacy tickers.
  const isRecordId = /^[a-f0-9]{32,64}$/i.test(currentClean) || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(currentClean) || /^(pp-)?\d{4,10}$/i.test(currentClean) || /^PPCF-\d+$/i.test(currentClean);
  const parsedCurrent = parseComicSlug(currentClean);
  if (!isRecordId && !parsedCurrent?.isDelimited && targetSlug && targetSlug.toLowerCase() !== currentClean.toLowerCase()) {
    redirect(`/comics/${targetSlug}`);
  }

  const cbVideo = findComicBaseVideoForComic(comic.series, comic.issue_number);
  const cleanSourceId = String((comic as any).pp_source_id || (comic.panel_profits_data as any)?.["pricecharting-id"] || comic.id || "").replace(/^pp-/i, "").trim() || null;
  // Lets the sold-listing filter drop foreign editions / reprints filed under this product.
  const salesCtx = {
    productYear: comic.publication_year ? Number(comic.publication_year) : null,
    productName: [comic.title, (comic as any).variant].filter(Boolean).join(" "),
  };

  let railRows: Array<{ comics_id: string; cover_url: string | null; cover_source: string | null; cover_suspect: boolean | null; cgc_total: number | null; printing: string | null; variant_label: string | null; volume: string | null }> = [];
  let siblingComics: Array<Record<string, any>> = [];
  const snapshotObservations: SnapshotObservation[] = [];
  let salesObservations: SaleRow[] = [];
  // Start the sales / price-history / rail lookups now (they only need the base comic record)
  // so they run at the same time as the cover/census/GCD lookups instead of after them.
  const marketDataPromise = (async () => {
  try {
    const supabase = createAdminServerClient();

    // Sales for this exact catalog id from Supabase (verified_completed_sales, flagged rows excluded).
    // No title-matched cross-edition queries: sales are keyed to the book, never guessed by name.
    const salesPromise = primeSoldListings(cleanSourceId).then(() => ({ data: [] as SaleRow[] }));

    // Legacy pp_price_history is quarantined. Only PriceCharting authentic timeline points and verified auction sales are loaded.

    let railQuery = supabase
      .from("rail_books")
      .select("comics_id,cover_url,cover_source,cover_suspect,cgc_total,printing,variant_label,volume")
      .eq("series", comic.series)
      .eq("issue_number", String(comic.issue_number))
      .limit(8);
    if (comic.publication_year) railQuery = railQuery.eq("year", comic.publication_year);

    const siblingIssuesPromise = comic.series
      ? supabase
          .from("pp_comics")
          .select('id, series, issue_number, publication_year, cgc_total, cgc_9_8_count, pp_grade_9_8_price, "9.8", "9.6", "9.4", "9.2", "9.0", "7.0", "6.0", "4.0", raw, cover_url')
          .eq("series", comic.series)
          .order("cgc_total", { ascending: false, nullsFirst: false })
          .limit(100)
      : Promise.resolve({ data: [] });

    const [salesRes, railRes, siblingRes] = await Promise.all([
      salesPromise.then((r: any) => r, () => ({ data: [] })),
      railQuery.then((r: any) => r, () => ({ data: null })),
      siblingIssuesPromise.then((r: any) => r, () => ({ data: [] })),
    ]);

    salesObservations = (salesRes.data ?? []) as SaleRow[];
    // Individual dated PriceCharting / verified_completed_sales listings for this exact product.
    // Deduplicate cross-venue pairs for the SAME auction (e.g., Heritage exact day YYYY-MM-15 + GPAnalysis month-level YYYY-MM-01
    // at identical price within $5 / 1% and same grade or 0.5 half-grade refinement like 4.5 vs PriceCharting's bucketed 4.0).
    const rawDirectSold = getSoldListings(cleanSourceId, 1000, salesCtx).filter((s) => Boolean(s.grade && s.priceUsd > 0));
    const dedupedDirectSold: typeof rawDirectSold = [];
    for (const s of rawDirectSold) {
      const sMonth = String(s.saleDate || "").slice(0, 7);
      const sMs = Date.parse(String(s.saleDate || ""));
      const sGrade = normalizeGradeLabel(s.grade) || String(s.grade);
      const sNum = sGrade === "RAW" ? -1 : parseFloat(sGrade);
      const sIsGpa = /gpa/i.test(String(s.venue || ""));
      const sHasExactDay = String(s.saleDate || "").slice(8, 10) !== "01";
      const matchIdx = dedupedDirectSold.findIndex((existing) => {
        const eMonth = String(existing.saleDate || "").slice(0, 7);
        const eMs = Date.parse(String(existing.saleDate || ""));
        const eIsGpa = /gpa/i.test(String(existing.venue || ""));
        const sameMonth = Boolean(sMonth && eMonth === sMonth);
        // Heritage exact close dates often sit 30-50 days after GPAnalysis month-level YYYY-MM-01 dates
        // for the exact same auction (e.g. Jan 01 2022 GPA vs Feb 07 2022 Heritage at $102,000).
        const crossVenueWithin50d =
          sIsGpa !== eIsGpa &&
          Number.isFinite(sMs) &&
          Number.isFinite(eMs) &&
          Math.abs(sMs - eMs) <= 50 * 86_400_000;
        if (!sameMonth && !crossVenueWithin50d) return false;
        const priceDiff = Math.abs(existing.priceUsd - s.priceUsd);
        const priceTol = Math.max(5, Math.max(existing.priceUsd, s.priceUsd) * 0.01);
        if (priceDiff > priceTol) return false;
        const eGrade = normalizeGradeLabel(existing.grade) || String(existing.grade);
        if (eGrade === sGrade) return true;
        const eNum = eGrade === "RAW" ? -1 : parseFloat(eGrade);
        // Same exact calendar day & identical price (e.g. PriceCharting bucketing an eBay 4.5 slab into 4.0 or RAW):
        // always deduplicate regardless of venue and prefer the more specific graded/half-grade label.
        const sameExactDay = Boolean(s.saleDate && existing.saleDate && String(s.saleDate).slice(0, 10) === String(existing.saleDate).slice(0, 10) && sHasExactDay);
        if (sameExactDay) {
          if (eNum < 0 || sNum < 0) return true;
          if (eNum > 0 && sNum > 0 && Math.abs(eNum - sNum) <= 0.5) return true;
        }
        // PriceCharting buckets half-grades (e.g. 4.5) into whole-grade CIB (4.0); GPA carries the exact slab grade
        return eNum > 0 && sNum > 0 && Math.abs(eNum - sNum) <= 0.5 && (sIsGpa !== eIsGpa);
      });
      if (matchIdx === -1) {
        dedupedDirectSold.push({ ...s });
      } else {
        const existing = dedupedDirectSold[matchIdx];
        const eGrade = normalizeGradeLabel(existing.grade) || String(existing.grade);
        const eNum = eGrade === "RAW" ? -1 : parseFloat(eGrade);
        const eIsGpa = /gpa/i.test(String(existing.venue || ""));
        const eHasExactDay = String(existing.saleDate || "").slice(8, 10) !== "01";
        // Prefer exact auction date (Heritage/eBay day != 01), and preserve the more specific grade:
        // graded beats RAW, GPA beats non-GPA on half-grade mismatch, and half-grade (.5/.8) beats whole-grade bucket.
        const mergedDate = !eHasExactDay && sHasExactDay ? s.saleDate : existing.saleDate;
        const sIsHalf = sNum > 0 && Math.abs(sNum % 1) > 0.01;
        const eIsHalf = eNum > 0 && Math.abs(eNum % 1) > 0.01;
        const mergedGrade = eGrade === sGrade
          ? existing.grade
          : eNum < 0 && sNum > 0
          ? s.grade
          : sNum < 0 && eNum > 0
          ? existing.grade
          : sIsGpa && !eIsGpa
          ? s.grade
          : eIsGpa && !sIsGpa
          ? existing.grade
          : sIsHalf && !eIsHalf
          ? s.grade
          : existing.grade;
        const mergedVenue = !eIsGpa ? existing.venue : (!sIsGpa ? s.venue : existing.venue);
        dedupedDirectSold[matchIdx] = { ...existing, saleDate: mergedDate, grade: mergedGrade, venue: mergedVenue };
      }
    }
    for (const s of dedupedDirectSold) {
      if (!s.grade) continue;
      salesObservations.push({
        sale_price: s.priceUsd,
        sale_date: s.saleDate,
        native_grade_text: s.grade,
        venue: sanitizeVenue(s.venue),
      });
    }
    if (railRes.data) railRows = railRes.data as typeof railRows;
    if (siblingRes.data) siblingComics = siblingRes.data;
  } catch (_) {}
  })();

  const isCatalogNewsstand = [
    (comic as any).variant,
    (comic as any).variant_type,
    (comic as any).edition,
  ].some((value) => /newsstand/i.test(String(value || '')));

  let [coverEvidence, censusDossier, userStatus, gcdRelational, gcdStoryDossier, livePriceCharting, liveTimeline, newsState, gpaLadder] = await Promise.all([
    getComicCoverEvidence(comic.id).catch((err) => {
      console.warn("Cover evidence read unavailable:", err);
      return null;
    }),
    getComicCensusDossier(comic.series, comic.issue_number, {
      publicationYear: comic.publication_year,
      // CGC's public row is issue-wide for ASM #300: Newsstand is included in
      // the base issue census rather than exposed as a separate CGC row.
      variant: isCatalogNewsstand ? null : ((comic as any).variant || (comic as any).variant_label || (comic as any).cover_variant || null),
      catalogId: cleanSourceId || comic.id,
    }).catch((err) => {
      console.warn("Census dossier read unavailable:", err);
      return null;
    }),
    user
      ? getComicUserStatus(comic.id).catch((err) => {
          console.warn("User status read unavailable:", err);
          return {
            isInCollection: false,
            collectionItem: null,
            isInWatchlist: false,
            watchlistItem: null,
          };
        })
      : Promise.resolve({
          isInCollection: false,
          collectionItem: null,
          isInWatchlist: false,
          watchlistItem: null,
        }),
    getGcdRelationalData(
      (comic as any).gcd_issue_id || comic.gcd_source_id || (comic.gcd_data as any)?.["GCD - gcd_issue.id"],
      comic.series && comic.publication_year && !comic.series.includes("(")
        ? `${comic.series} (${comic.publication_year})`
        : comic.series,
      comic.issue_number,
      comic.publication_year
    ).catch((err) => {
      console.warn("GCD relational read unavailable:", err);
      return null;
    }),
    resolveGcdStoryDossier(
      (comic as any).gcd_issue_id || comic.gcd_source_id || (comic.gcd_data as any)?.["GCD - gcd_issue.id"] || (comic.gcd_data as any)?.["GCD Source ID"],
      comic.series,
      comic.issue_number,
      comic.publication_year
    ).catch((err) => {
      console.warn("GCD story dossier read unavailable:", err);
      return null;
    }),
    // No PriceCharting calls at render: stored prices come from the nightly job.
    Promise.resolve(null as TranslatedComicPricing | null),
    loadStoredTimeline(cleanSourceId, { series: comic.series, issue: String(comic.issue_number ?? "") }),
    // live news shock map (same engine as the assets rail); missing → no news pressure, never invented
    getShocks().catch(() => null),
    // GPA data is shelved: its stored transactions are stale and mis-keyed (e.g. ASM #300 "9.8" at $427),
    // and when present it replaced the real completed-sales ledger. Comps come only from completed sales.
    Promise.resolve(null as Awaited<ReturnType<typeof getGpaValuationLadder>> | null),
  ]);
  const seriesLabel = displaySeries(comic.series, comic.issue_number);
  const issueLabel = displayIssue(comic.issue_number);
  const debut = resolveIssueDebuts(comic.series, comic.issue_number);
  const tickerSymbol =
    (comic.panel_profits_data as any)?.ticker ||
    formatComicEquityTicker(comic.series, comic.issue_number);

  // Non-pricing metadata hierarchy: GCD 1st -> ComicBase 2nd -> Legacy Master 3rd
  // Strictly separated from secondary market transaction / observation dates
  const resolvedPubDate =
    (comic.gcd_data as Record<string, unknown> | undefined)?.["GCD - gcd_issue.publication_date"] as string ||
    (comic.gcd_data as Record<string, unknown> | undefined)?.["issue_publication_date"] as string ||
    (comic.gcd_data as Record<string, unknown> | undefined)?.["publication_date"] as string ||
    (comic.comicbase_data as Record<string, unknown> | undefined)?.["pub_date"] as string ||
    comic.publication_date ||
    (comic.comicbase_data as Record<string, unknown> | undefined)?.["CB - Value Year 1"] as string ||
    null;

  const gcdData = (comic.gcd_data as Record<string, any>) || {};
  const gcdBadges = (gcdData.key_badges as string[]) || [];

  const gcdPublisher =
    (gcdData as any)["GCD - gcd_publisher"] ||
    (gcdData as any)["GCD - series.publisher"] ||
    (gcdData as any).publisher ||
    null;
  const authoritativePublisher = resolveAuthoritativePublisher(comic.series, gcdPublisher || comic.publisher, comic.publication_year);

  const sanitizeCreator = (val: any): string => {
    if (!val || typeof val !== "string") return "";
    const trimmed = val.trim();
    if (!trimmed || trimmed === "?" || /^\?\s*[\[\(]/.test(trimmed) || /^(none|null|undefined|unknown|typeset|various)$/i.test(trimmed)) return "";
    if (/[\u0400-\u04FF\uAC00-\uD7AF\u1100-\u11FF]/.test(trimmed)) return "";
    return trimmed;
  };

  const fandomCredits = (comic as any).fandom_credits || (comic.panel_profits_data as any)?.fandom_credits || null;

  const cleanGcdWriter = sanitizeCreator(gcdStoryDossier?.leadWriter) || sanitizeCreator(fandomCredits?.writer?.[0]) || sanitizeCreator(gcdData.writer) || sanitizeCreator(gcdData["GCD - story.writer"]) || sanitizeCreator((comic.comicbase_data as any)?.["CB - Writer"]) || sanitizeCreator(gcdRelational?.allWriters?.[0]) || (debut?.creators?.[0] ?? "");
  const cleanGcdPenciler = sanitizeCreator(gcdStoryDossier?.leadPenciler) || sanitizeCreator(fandomCredits?.penciler?.[0]) || sanitizeCreator(fandomCredits?.artist?.[0]) || sanitizeCreator(gcdData.penciler) || sanitizeCreator(gcdData["GCD - story.penciler"]) || sanitizeCreator((comic.comicbase_data as any)?.["CB - Artist"]) || sanitizeCreator(gcdRelational?.allPencilers?.[0]) || (debut?.creators?.[1] ?? "");
  const cleanGcdInker = sanitizeCreator(gcdStoryDossier?.leadInker) || sanitizeCreator(fandomCredits?.inker?.[0]) || sanitizeCreator(gcdData.inker) || sanitizeCreator(gcdData["GCD - story.inker"]) || sanitizeCreator(gcdRelational?.allInkers?.[0]);
  const cleanGcdColorist = sanitizeCreator(gcdStoryDossier?.leadColorist) || sanitizeCreator(fandomCredits?.colorist?.[0]) || sanitizeCreator(gcdData.colorist) || sanitizeCreator(gcdData["GCD - story.colorist"]) || sanitizeCreator(gcdRelational?.allColorists?.[0]);
  const cleanGcdLetterer = sanitizeCreator(gcdStoryDossier?.leadLetterer) || sanitizeCreator(fandomCredits?.letterer?.[0]) || sanitizeCreator(gcdData.letterer) || sanitizeCreator(gcdData["GCD - story.letterer"]) || sanitizeCreator(gcdRelational?.allLetterers?.[0]);
  const cleanGcdEditor = sanitizeCreator(gcdStoryDossier?.leadEditor) || sanitizeCreator(fandomCredits?.editor?.join(", ")) || sanitizeCreator(gcdData.editor) || sanitizeCreator(gcdData["GCD - story.editor"]) || sanitizeCreator(gcdRelational?.allEditors?.join(", "));

  const enrichedGcdData = {
    ...gcdData,
    story_title: gcdStoryDossier?.leadStoryTitle || gcdData.story_title || gcdData["GCD - story.lead_title"] || "",
    synopsis: gcdStoryDossier?.leadSynopsis || gcdData.synopsis || gcdData["GCD - story.synopsis"] || (comic.comicbase_data as any)?.["CB - Notes"] || "",
    characters: gcdStoryDossier?.leadCharacters || gcdData.characters || gcdData["GCD - story.characters"] || "",
    writer: cleanGcdWriter,
    penciler: cleanGcdPenciler,
    inker: cleanGcdInker,
    colorist: cleanGcdColorist,
    letterer: cleanGcdLetterer,
    editor: cleanGcdEditor,
    genre: gcdStoryDossier?.leadGenre || gcdData.genre || gcdData["GCD - story.genre"] || "",
  };
  const isCe70Seat = Boolean(
    (comic as any).seat_number ||
    (comic.panel_profits_data as any)?.seat_number ||
    (comic as any).is_ce70_seat
  );

  const ppData = (comic.panel_profits_data ?? {}) as Record<string, any>;
  const calculatedEra = comic.publication_year ? resolveProductionAge(Number(comic.publication_year)) : null;
  const realEra: string | null = (calculatedEra && calculatedEra !== 'unknown') ? calculatedEra : (ppData.era || (comic as any).production_age || null);
  const eraColors = getEraColors(String(realEra || "modern").toLowerCase());
  const consensusFmv = Number(comic.pp_grade_9_8_price || comic.baseline_grade_9_8_value || 0);
  const candidateRawPrice = Number(
    (comic as any).pp_price_raw ||
    ppData["PP - Ungraded Market Price"] ||
    ppData["PP - Grade RAW Market Price"] ||
    ppData["raw_market_price"] ||
    comic.comicbase_price ||
    0
  );

  //Sales, price history and rail rows were fetched in parallel with the lookups above.
  await marketDataPromise;

  const salesByGrade = countSalesByGrade(salesObservations);
  // Authoritative GPA lifetime sales counts supersede PriceCharting observations
  if (gpaLadder?.hasGpaData && gpaLadder.lifetimeSalesByGrade) {
    for (const [grade, stats] of Object.entries(gpaLadder.lifetimeSalesByGrade)) {
      if (stats.totalSold > 0) {
        salesByGrade.set(grade, stats.totalSold);
      }
    }
  }

  // Never truncate price data or sales transactions
  // When authoritative GPA Universal transactions exist for this vintage book, use GPA exclusively
  // so other volumes are never mixed in.
  if (gpaLadder?.hasGpaData && gpaLadder.historicalTransactions.length > 0) {
    salesObservations = gpaLadder.historicalTransactions.map((s) => ({
      sale_price: s.priceUsd,
      sale_date: s.date,
      native_grade_text: s.grade,
      venue: s.platform,
    }));
  }

  const formattedSales = (gpaLadder?.hasGpaData && gpaLadder.historicalTransactions.length > 0)
    ? gpaLadder.historicalTransactions.map((s) => ({
        grade: s.grade,
        priceUsd: s.priceUsd,
        date: s.date,
        platform: s.platform,
      }))
    : toSaleList(salesObservations).map((s) => ({
        grade: s.grade,
        priceUsd: s.priceUsd,
        date: s.date,
        platform: s.platform ?? undefined,
      }));

  // Fallback guarantee: Never show zero comps if authentic local sold records exist
  if (formattedSales.length === 0 && cleanSourceId) {
    const directSold = getSoldListings(cleanSourceId, undefined, salesCtx);
    for (const ds of directSold) {
      if (ds.grade && ds.priceUsd > 0) {
        formattedSales.push({
          grade: ds.grade,
          priceUsd: ds.priceUsd,
          date: ds.saleDate,
          platform: sanitizeVenue(ds.venue),
        });
      }
    }
  }
  const latestSale = lastSale(salesObservations);
  const saleDates = toSaleList(salesObservations).map((s) => s.date).sort();
  const snapshotLatest = latestSnapshotDate(snapshotObservations);
  const snapshotCount = new Set(snapshotObservations.map((o) => o.observed_at)).size;

  // ── ONE PRICE LADDER ────────────────────────────────────────────────────────
  // Stored PriceCharting grade prices (nightly job → pp_series_rows_full) and GPA grade values
  // are the stored estimates; clean sales (verified_completed_sales minus flagged rows, plus GPA
  // transactions) are the comps. lib/pricing/price-ladder.ts applies the one headline rule.
  const verifiedCounts = cleanSourceId ? getVerifiedSaleCounts(cleanSourceId, salesCtx) : {};
  const rawSoldListingsAudit = cleanSourceId ? auditSoldListings(cleanSourceId, salesCtx) : {
    totalRaw: 0,
    acceptedCount: 0,
    rejectedCount: 0,
    rejectionBreakdown: {},
    rejectedSales: [],
  };
  // Align accepted/total clean comp count with the cross-venue deduplicated salesObservations so
  // Audit Ledger, Sales Comps, Census Rack, and Chart Pills all report the exact same unique comp count.
  const dedupedUniqueCount = salesObservations.length;
  const soldListingsAudit =
    dedupedUniqueCount > 0 && rawSoldListingsAudit.acceptedCount > dedupedUniqueCount
      ? {
          ...rawSoldListingsAudit,
          acceptedCount: dedupedUniqueCount,
          totalRaw: dedupedUniqueCount + rawSoldListingsAudit.rejectedCount,
        }
      : rawSoldListingsAudit;
  // Reconcile verifiedCounts totals with deduplicated salesByGrade so Census Rack and TradingChartPanel never double-count
  for (const [grade, stat] of Object.entries(verifiedCounts)) {
    const dedupCount = salesByGrade.get(grade);
    if (dedupCount != null) {
      verifiedCounts[grade] = { ...stat, total: dedupCount };
    } else if (stat.total > 0) {
      salesByGrade.set(grade, stat.total);
    }
  }
  const dbSales = getSoldListings(cleanSourceId, 100000, salesCtx);

  // ATH = highest single recorded clean sale of this exact book.
  const athSale = (() => {
    let best: { priceUsd: number; date: string; grade: string | null; venue: string | null; title: string | null } | null = null;
    if (gpaLadder?.hasGpaData && gpaLadder.historicalTransactions.length > 0) {
      for (const s of gpaLadder.historicalTransactions) {
        if (!best || s.priceUsd > best.priceUsd) {
          best = { priceUsd: s.priceUsd, date: s.date, grade: s.grade, venue: s.platform, title: `${comic.series} #${comic.issue_number}` };
        }
      }
    }
    for (const s of dbSales) {
      if (!best || s.priceUsd > best.priceUsd) {
        best = { priceUsd: s.priceUsd, date: s.saleDate, grade: s.grade, venue: sanitizeVenue(s.venue), title: s.title };
      }
    }
    return best;
  })();

  // CGC population map (keys "9_8") from the resolved census dossier (cgc_population only).
  const authoritativeCgcPopMap: Record<string, number> | null = (() => {
    if (censusDossier?.grades && censusDossier.grades.length > 0) {
      const m: Record<string, number> = {};
      for (const g of censusDossier.grades) {
        const num = g.grade_numeric != null ? Number(g.grade_numeric) : parseFloat(String(g.native_grade_text || ""));
        if (!isNaN(num) && num >= 0.5 && num <= 10.0) {
          const key = num.toFixed(1).replace(".", "_");
          m[key] = (m[key] || 0) + Number(g.count_at_grade || 0);
        }
      }
      if (Object.keys(m).length > 0) return m;
    }
    // Census comes only from cgc_population (via the dossier). No row-level cgc_pop fallback.
    return null;
  })();

  const storedGradePrices: Record<string, number | null | undefined> = {
    ...(panelProfitsGrades(comic) as Record<string, number | undefined>),
    ...(gpaLadder?.hasGpaData ? gpaLadder.grades : {}),
  };
  delete storedGradePrices["9.8_sell"];

  const compSeen = new Set<string>();
  const ladderComps: CompSale[] = [];
  const pushComp = (grade: string | null, priceUsd: number, soldAt: string) => {
    const g = normalizeLadderGrade(grade);
    if (!g || !(priceUsd > 0) || !soldAt) return;
    const key = `${g}|${soldAt.slice(0, 10)}|${Math.round(priceUsd * 100)}`;
    if (compSeen.has(key)) return;
    compSeen.add(key);
    ladderComps.push({ grade: g, priceUsd, soldAt });
  };
  for (const s of dbSales) pushComp(s.grade, s.priceUsd, s.saleDate);
  for (const s of gpaLadder?.historicalTransactions ?? []) pushComp(s.grade, s.priceUsd, s.date);

  const censusForLadder: Record<string, number> | null = authoritativeCgcPopMap
    ? Object.fromEntries(Object.entries(authoritativeCgcPopMap).map(([k, v]) => [k.replace("_", "."), Number(v)]))
    : null;
  const priceLadder = buildPriceLadder({ stored: storedGradePrices, comps: ladderComps, censusByGrade: censusForLadder });
  ppData.price_ladder = priceLadder;

  const rawLatticeUnchecked: Record<string, number | null | undefined> = ladderPrices(priceLadder);

  // Where the sales median replaced a stored estimate, record both (Audit panel shows it).
  const salesOverrides: Record<string, { medianUsd: number; salesUsed: number; latestSaleDate: string; oldestUsedDate: string; summaryUsd: number | null }> = {};
  for (const r of Object.values(priceLadder.rungs)) {
    if (r.evidence !== "market") continue;
    const stored = storedGradePrices[r.grade];
    const storedNum = stored != null && Number(stored) > 0 ? Number(stored) : null;
    if (storedNum !== null && Math.abs(r.priceUsd - storedNum) / storedNum <= 0.0001) continue;
    salesOverrides[r.grade] = {
      medianUsd: r.priceUsd,
      salesUsed: r.salesUsed,
      latestSaleDate: r.lastSale?.soldAt.slice(0, 10) ?? "",
      oldestUsedDate: "",
      summaryUsd: storedNum,
    };
  }
  if (Object.keys(salesOverrides).length > 0) ppData.sales_price_overrides = salesOverrides;

  // Push the ladder onto the row/ppData so every panel reads the same number; unpriced grades are blanked.
  const topGradeStatus: Record<string, { kind: "market" | "sale" | "estimate"; priceUsd: number; date: string | null }> = {};
  {
    const row = comic as any;
    const allGrades = new Set<string>([...Object.keys(storedGradePrices), ...Object.keys(priceLadder.rungs), "9.9", "10.0"]);
    for (const g of allGrades) {
      const r = priceLadder.rungs[g];
      if (r) {
        topGradeStatus[g] = {
          kind: r.evidence === "market" ? "market" : r.evidence === "thin" ? "sale" : "estimate",
          priceUsd: r.priceUsd,
          date: r.lastSale?.soldAt.slice(0, 10) ?? null,
        };
        if (g === "RAW") {
          row.raw = r.priceUsd;
          row.pp_price_raw = r.priceUsd;
          ppData["PP - Ungraded Market Price"] = String(r.priceUsd);
          ppData["PP - Grade RAW Market Price"] = String(r.priceUsd);
          ppData["raw_market_price"] = r.priceUsd;
        } else {
          row[g] = r.priceUsd;
          row[`pp_price_${g.replace(".", "_")}`] = r.priceUsd;
          ppData[`PP - Grade ${g} Market Price`] = String(r.priceUsd);
          ppData[`grade_${g.replace(".", "_")}`] = r.priceUsd;
          if (g === "9.8") row.pp_grade_9_8_price = r.priceUsd;
        }
      } else if (g !== "RAW") {
        row[g] = null;
        row[`pp_price_${g.replace(".", "_")}`] = null;
        delete ppData[`PP - Grade ${g} Market Price`];
        delete ppData[`grade_${g.replace(".", "_")}`];
      }
    }
    ppData.top_grade_status = topGradeStatus;
    ppData.verified_sale_counts = verifiedCounts;
  }

  // Ladder violations (raw above the standard 9.8) are data errors: shown unpriced, fixed at source.
  const quarantinedGrades: string[] = priceLadder.violations.map((v) => v.grade);
  const rawLattice: Record<string, number | undefined> = Object.fromEntries(
    Object.entries(rawLatticeUnchecked)
      .filter(([g, v]) => v != null && !quarantinedGrades.includes(g))
      .map(([g, v]) => [g, Number(v)])
  );
  if (quarantinedGrades.length > 0) {
    for (const g of quarantinedGrades) {
      if (g === "RAW") {
        delete ppData["PP - Ungraded Market Price"];
        delete ppData["PP - Grade RAW Market Price"];
        delete ppData["raw_market_price"];
        if (ppData.spreads) delete ppData.spreads.RAW;
      }
    }
    ppData.price_quarantine = {
      grades: quarantinedGrades,
      reason: priceLadder.violations.map((v) => v.reason).join("; "),
    };
  }
  const cgcPopMap = authoritativeCgcPopMap;

  // Cohort rollup function to map half-grades to benchmark ladder rungs
  // Eliminates 27-row scraper truncation artifacts and rolls up verified sales into authentic volume cohorts
  const getCohortSales = (targetGrade: string): number | null => {
    if (targetGrade === "RAW") {
      return verifiedCounts["RAW"]?.last12m || verifiedCounts["RAW"]?.total || salesByGrade.get("RAW") || null;
    }
    if (targetGrade === "4.0") {
      const v4 = verifiedCounts["4.0"]?.last12m || verifiedCounts["4.0"]?.total || 0;
      const v5 = verifiedCounts["5.0"]?.last12m || verifiedCounts["5.0"]?.total || 0;
      const v3 = verifiedCounts["3.0"]?.last12m || verifiedCounts["3.0"]?.total || 0;
      const tot = v4 + v5 + v3;
      return tot > 0 ? tot : (salesByGrade.get("4.0") ?? null);
    }
    if (targetGrade === "6.0") {
      const v6 = verifiedCounts["6.0"]?.last12m || verifiedCounts["6.0"]?.total || 0;
      const v7 = verifiedCounts["7.0"]?.last12m || verifiedCounts["7.0"]?.total || 0;
      const tot = v6 + v7;
      return tot > 0 ? tot : (salesByGrade.get("6.0") ?? null);
    }
    if (targetGrade === "8.0") {
      const v8 = verifiedCounts["8.0"]?.last12m || verifiedCounts["8.0"]?.total || 0;
      const v9 = verifiedCounts["9.0"]?.last12m || verifiedCounts["9.0"]?.total || 0;
      const tot = v8 + v9;
      return tot > 0 ? tot : (salesByGrade.get("8.0") ?? null);
    }
    if (targetGrade === "9.2") {
      const v92 = verifiedCounts["9.2"]?.total || verifiedCounts["9.2"]?.last12m || 0;
      const v94 = verifiedCounts["9.4"]?.total || 0;
      const v96 = verifiedCounts["9.6"]?.total || 0;
      const tot = v92 + v94 + v96;
      return tot > 0 ? tot : (salesByGrade.get("9.2") ?? null);
    }
    return salesByGrade.get(targetGrade) ?? null;
  };

  // No PriceCharting page fetch and no write to The_Final_Solution on page view.
  // Viewing a comic must never load PriceCharting or overwrite comics_market (it erased CGC census).
  const apiProduct = await Promise.race([
    fetchPriceChartingApiProduct(String(comic.id)),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 1000)),
  ]);
  const fullPage = null as Awaited<ReturnType<typeof fetchPriceChartingFullPage>>;
  if (fullPage) {
    const reconciledGuide = reconcileGradeLattice(
      fullPage.fullPriceGuide,
      fullPage.soldListings
    );
    const fpgMap: Record<string, number | null> = {
      Raw: reconciledGuide["Ungraded"] ?? null,
      "2.0": reconciledGuide["2.0"] ?? null,
      "3.0": reconciledGuide["3.0"] ?? null,
      "4.0": reconciledGuide["4.0"] ?? null,
      "5.0": reconciledGuide["5.0"] ?? null,
      "6.0": reconciledGuide["6.0"] ?? null,
      "7.0": reconciledGuide["7.0"] ?? null,
      "8.0": reconciledGuide["8.0"] ?? null,
      "9.0": reconciledGuide["9.0"] ?? null,
      "9.2": reconciledGuide["9.2"] ?? null,
      "9.4": reconciledGuide["9.4"] ?? null,
      "9.6": reconciledGuide["9.6"] ?? null,
      "9.8": reconciledGuide["9.8"] ?? null,
      "10.0": reconciledGuide["10"] ?? null,
    };
    for (const [grade, val] of Object.entries(fpgMap)) {
      if (val !== null) {
        rawLattice[grade] = val;
      }
    }
  }
  if (apiProduct) {
    const apiMap: Record<string, number | null> = {
      "Raw": apiProduct.pricesUsd.raw,
      "2.0": apiProduct.pricesUsd.grade_2_0,
      "3.0": apiProduct.pricesUsd.grade_3_0,
      "4.0": apiProduct.pricesUsd.grade_4_0,
      "5.0": apiProduct.pricesUsd.grade_5_0,
      "6.0": apiProduct.pricesUsd.grade_6_0,
      "7.0": apiProduct.pricesUsd.grade_7_0,
      "8.0": apiProduct.pricesUsd.grade_8_0,
      "9.0": apiProduct.pricesUsd.grade_9_0,
      "9.2": apiProduct.pricesUsd.grade_9_2,
      "9.4": apiProduct.pricesUsd.grade_9_4,
      "9.6": apiProduct.pricesUsd.grade_9_6,
      "9.8": apiProduct.pricesUsd.grade_9_8,
      "10.0": apiProduct.pricesUsd.grade_10_0,
    };
    for (const [g, usd] of Object.entries(apiMap)) {
      if (usd != null && usd > 0) {
        const ladderKey = g === "Raw" ? "RAW" : g;
        const ladderRung = priceLadder.rungs[ladderKey];
        // Never let a PriceCharting guide estimate overwrite a grade backed by verified completed sales
        // (protects against mis-slotted guides such as a 7.5 sale mapped onto 7.0 or stale 2.0 estimates).
        const hasVerifiedSale = Boolean(ladderRung?.lastSale && ladderRung.priceUsd > 0);
        if (!hasVerifiedSale) {
          (rawLattice as Record<string, number | null>)[g] = usd;
        }
      }
    }
  }

  // Completed eBay / Heritage sales (The_Final_Solution ledger + Clean verified sales) set the price
  // for every grade that has at least 3 sales in the last 12 months (24 if thin). Guide prices only
  // remain for grades with no sales, and are labelled as such.
  const saleStats = getGradeSalesStats(cleanSourceId, salesCtx);
  const saleGrades = new Set<string>();
  for (const [g, st] of saleStats) {
    if (!(st.medianUsd > 0)) continue;
    const key = g === "RAW" ? "RAW" : g;
    (rawLattice as Record<string, number | undefined>)[key] = st.medianUsd;
    saleGrades.add(key);
  }
  if (saleGrades.has("RAW")) delete (rawLattice as Record<string, number | undefined>)["Raw"];
  else if ((rawLattice as any)["Raw"] != null && (rawLattice as any)["RAW"] == null) {
    (rawLattice as any)["RAW"] = (rawLattice as any)["Raw"];
    delete (rawLattice as any)["Raw"];
  }

  // Merge all verified sale grades (from priceLadder comps AND saleStats) so monotonicity
  // preserves real auction clearances over stale PriceCharting guide estimates.
  const allVerifiedSaleGrades = new Set<string>(saleGrades);
  for (const r of Object.values(priceLadder.rungs)) {
    if (r.lastSale && r.priceUsd > 0) allVerifiedSaleGrades.add(r.grade);
  }
  const monotonicResult = enforceMonotonicLattice({
    lattice: rawLattice,
    saleGrades: allVerifiedSaleGrades,
    censusByGrade: censusForLadder,
  });
  for (const key of Object.keys(rawLattice)) {
    if (!(key in monotonicResult.lattice)) delete rawLattice[key];
  }
  for (const [key, val] of Object.entries(monotonicResult.lattice)) {
    rawLattice[key] = val;
  }
  if (monotonicResult.dropped.length > 0) {
    for (const d of monotonicResult.dropped) {
      if (!quarantinedGrades.includes(d.grade)) quarantinedGrades.push(d.grade);
    }
    const existingReason = ppData.price_quarantine?.reason ? `${ppData.price_quarantine.reason}; ` : "";
    ppData.price_quarantine = {
      grades: quarantinedGrades,
      reason: existingReason + monotonicResult.dropped.map((d) => d.reason).join("; "),
    };
  }
  const hasSalePricing = saleGrades.size > 0;

  const gradeLattice = Object.entries(rawLattice).map(([grade, priceUsd]) => {
    const gpaSalesCount = gpaLadder?.lifetimeSalesByGrade?.[grade]?.totalSold ?? null;
    // Use consistent lifetime unique sale counts across all grades so Census Rack,
    // Sales Volume donut, Chart Pills, Sales Comps, and Audit Ledger never mix 12m
    // counts on one grade with lifetime totals on others.
    const realSales = (gpaSalesCount && gpaSalesCount > 0 ? gpaSalesCount : null)
      ?? (verifiedCounts[grade]?.total && verifiedCounts[grade].total > 0 ? verifiedCounts[grade].total : null)
      ?? (salesByGrade.get(grade) || null)
      ?? (verifiedCounts[grade]?.last12m || null)
      ?? getCohortSales(grade)
      ?? null;

    return {
      grade,
      priceUsd: Number(priceUsd),
      salesVolume: realSales != null && realSales > 0 ? Number(realSales) : null,
      observedAt: saleGrades.has(grade)
        ? `Median of ${saleStats.get(grade)?.salesUsed ?? 0} completed sales`
        : hasSalePricing ? "Guide price (no recent sales)" : (gpaLadder?.hasGpaData ? "CGC / GPA Verified" : (livePriceCharting ? "Exchange Benchmark Feed" : null)),
    };
  });

  const railVolumeRaw = Number(railRows.find((r) => r.volume != null)?.volume);
  const railVolume = Number.isFinite(railVolumeRaw) && railVolumeRaw > 0 ? railVolumeRaw : null;
  const hasCensus = Boolean(censusDossier?.grades && censusDossier.grades.length > 0);
  const highGradeCount =
    censusDossier?.grades?.filter((g) => (g.grade_numeric != null && g.grade_numeric >= 9.6) || (g.native_grade_text && parseFloat(g.native_grade_text) >= 9.6)).reduce((sum, g) => sum + (g.count_at_grade || 0), 0) || 0;
  const census98CountOnly =
    censusDossier?.grades?.filter((g) => (g.grade_numeric != null && Math.abs(g.grade_numeric - 9.8) < 0.05) || (g.native_grade_text && g.native_grade_text.trim() === "9.8")).reduce((sum, g) => sum + (g.count_at_grade || 0), 0) || 0;

  // CGC total from the catalog rail row when the census dossier has no snapshot for this book.
  const totalGradedCount = Number(
    censusDossier?.snapshot?.total_graded ||
    (hasCensus && censusDossier?.grades ? censusDossier.grades.reduce((acc, g) => acc + (g.count_at_grade || 0), 0) : 0) ||
    0
  );
  const censusSnapshotDate = censusDossier?.snapshot?.snapshot_timestamp || null;

  // Consolidate CGC Census grades:
  // 1. Ditch PG, NG, CVR, and non-numeric annotations
  // 2. Put same and same together under 1 grade column from 0.5 to 10.0
  const consolidatedGradeMap = new Map<string, number>();
  if (hasCensus && censusDossier?.grades) {
    for (const b of censusDossier.grades) {
      const count = Number(b.count_at_grade || 0);
      if (count <= 0) continue;

      let num: number | null = b.grade_numeric != null ? Number(b.grade_numeric) : null;
      if (num == null && b.native_grade_text) {
        const parsed = parseFloat(String(b.native_grade_text).trim());
        if (!isNaN(parsed)) num = parsed;
      }

      // Ditch non-numeric grades (PG, NG, CVR, etc.)
      if (num == null || isNaN(num) || num < 0.5 || num > 10.0) continue;

      // Canonical decimal formatting: e.g. 0.5, 1.0, 1.8, 9.8, 10.0
      const canonicalGrade = num.toFixed(1);
      consolidatedGradeMap.set(canonicalGrade, (consolidatedGradeMap.get(canonicalGrade) || 0) + count);
    }
  }

  // Sort descending from 10.0 down to 0.5
  const consolidatedHistogram = Array.from(consolidatedGradeMap.entries())
    .map(([grade, count]) => ({ grade, count }))
    .sort((a, b) => parseFloat(b.grade) - parseFloat(a.grade));

  const censusSummary = {
    totalGraded: totalGradedCount,
    highGradeCount,
    snapshotDate: censusSnapshotDate ?? "",
    histogram: consolidatedHistogram,
  };

  // Scarcity tier: Apex 9.8 count <= 5 or Sovereign is definitively Mythic (Unicorn float).
  // Next tier <= 25 is Legendary, <= 50 is Epic, <= 100 is Rare, <= 500 Uncommon, else Common.
  // CRITICAL: Prevent the "CGC Census Illusion" on modern mass-market books.
  // Modern comics with huge print runs (e.g. 129,490 copies for SSB #1) have low CGC census strictly due to
  // submission apathy ($6 comic costs $35 to slab). They are physically VERY COMMON, not Uncommon or Mythic.
  const pubYear = Number(comic.publication_year || (comic as any).year || (comic.publication_date ? new Date(comic.publication_date).getFullYear() : 2019));

  const censusAtOrAbove90 = censusNinePlus(censusDossier?.grades);
  const comicVariantDesc = (comic as any).variant || (comic as any).variant_label || (comic as any).variant_type || (comic as any).edition || comic.direct_or_variant || comic.cover_variant || null;
  const isVariantEdition = Boolean(comicVariantDesc && !['direct', 'newsstand', 'base', 'regular'].includes(String(comicVariantDesc).toLowerCase().trim()));
  const isNewsstandCatalogEdition = isCatalogNewsstand;
  const hasEditionSpecificCensus = !isNewsstandCatalogEdition || Boolean(
    censusDossier?.snapshot?.variant_name && /newsstand/i.test(String(censusDossier.snapshot.variant_name))
  );
  const canUseCensusForEdition = hasEditionSpecificCensus;
  const editionPopulationModel: EditionPopulationModel | null = isNewsstandCatalogEdition
    ? await loadEditionPopulationModel({
        catalogId: cleanSourceId || String(comic.id),
        edition: 'newsstand',
        grade: '9.8',
        series: comic.series,
        issueNumber: String(comic.issue_number),
        publicationYear: comic.publication_year,
      }).catch(() => null)
    : null;
  // Newsstand is a variant/distribution label, never the direct-edition flag.
  const isDirectBook = !isVariantEdition && ((comic as any).direct === 'direct' || isDirectEdition(comic.direct_or_variant));

  // Grade-gap baseline from cgc_issue_scarcity_v2; unified scarcity tier is resolved below once
  // print run and raw/anchor FMV are loaded so Hero badge and CensusBanner always agree.
  const censusScarcity = await loadCensusScarcityTier(censusDossier?.populationId ?? null);
  const rawScarcityTier: ScarcityTier | null = censusScarcity?.tier ?? null;

  const isSsb01Series = (/Silver Surfer.*Black/i.test(comic.title || "") || /Silver Surfer.*Black/i.test(comic.series || "")) && /#?1\b/.test(String(comic.issue_number || ""));
  const isSsb01MainA = cleanSourceId === "2412811" || comic?.id === "2412811" || (comic as any)?.ticker === "SSB01";

  const isAsm01_1963 =
    cleanSourceId === "2314818" ||
    comic?.id === "2314818" ||
    (comic as any)?.ticker === "ASM01" ||
    (/^(?:The\s+)?Amazing Spider-Man/i.test(comic.series || "") && String(comic.issue_number || "").replace(/^#/, "") === "1" && Number(comic.publication_year) === 1963);

  if (isAsm01_1963) {
    gcdRelational = {
      baseIssueId: 17568,
      seriesName: "The Amazing Spider-Man",
      issueNumber: "1",
      publicationDate: "March 1963",
      variants: ASM01_1963_CANONICAL_VARIANTS,
      foreignEditions: gcdRelational?.foreignEditions || [],
      stories: gcdRelational?.stories || [],
      issueCredits: gcdRelational?.issueCredits || [],
      allWriters: gcdRelational?.allWriters?.length ? gcdRelational.allWriters : ["Stan Lee"],
      allPencilers: gcdRelational?.allPencilers?.length ? gcdRelational.allPencilers : ["Steve Ditko"],
      allInkers: gcdRelational?.allInkers?.length ? gcdRelational.allInkers : ["Steve Ditko"],
      allColorists: gcdRelational?.allColorists?.length ? gcdRelational.allColorists : ["Stan Goldberg"],
      allLetterers: gcdRelational?.allLetterers?.length ? gcdRelational.allLetterers : ["John Duffy"],
      allEditors: gcdRelational?.allEditors?.length ? gcdRelational.allEditors : ["Stan Lee"],
      allCoverArtists: ["Jack Kirby", "Steve Ditko"],
    };
  } else if (isSsb01Series && (!gcdRelational || !gcdRelational.variants || gcdRelational.variants.length < 2)) {
    gcdRelational = {
      baseIssueId: 1975956,
      seriesName: "Silver Surfer: Black",
      issueNumber: "1",
      publicationDate: "August 2019",
      variants: SSB01_CANONICAL_VARIANTS,
      foreignEditions: gcdRelational?.foreignEditions || [],
      stories: gcdRelational?.stories || [],
      issueCredits: gcdRelational?.issueCredits || [],
      allWriters: ["Donny Cates"],
      allPencilers: ["Tradd Moore"],
      allInkers: ["Tradd Moore"],
      allColorists: ["Dave Stewart"],
      allLetterers: ["Clayton Cowles"],
      allEditors: ["Darren Shan", "Lauren Amaro", "Danny Khazem"],
      allCoverArtists: [
        "Tradd Moore",
        "Mike Deodato",
        "Ron Lim",
        "Mike Zeck",
        "Nick Bradshaw",
        "Gerald Parel",
        "Matt DiMasi",
        "Ryan Brown",
        "Gabriele Dell'Otto",
        "Lucio Parrillo",
        "Gabriel Rodriguez",
        "Scott Williams",
        "Junggeun Yoon",
        "Clayton Crain",
        "Joe Jusko",
        "Adi Granov",
      ],
    };
  }
  // ── ONE FLOAT MODEL ── lib/equity/float-model.ts
  // Distribution (ceiling) = print run on file from Comichron/Diamond or SoO data; census = floor;
  // survivors and raw float are labelled estimates; active supply = clean sales in the last 12 months.
  const [printRunRecord, supplyEstimate, bookFloat] = await Promise.all([
    loadPrintRun(cleanSourceId || comic.id),
    loadSupplyEstimate(cleanSourceId || comic.id),
    getBookFloat(cleanSourceId ?? ""),
  ]);
  const yearAgoMs = Date.now() - 365 * 86_400_000;
  const floatProfile = computeFloatProfile({
    printRun: printRunRecord,
    censusTotal: totalGradedCount,
    publicationYear: comic.publication_year ? Number(comic.publication_year) : null,
    sales12m: ladderComps.filter((c) => Date.parse(c.soldAt) >= yearAgoMs).length,
  });
  ppData.float_profile = floatProfile;
  // The_Final_Solution float system (book_float): printed copies, survivors (with range), CGC census,
  // raw survivors, active float and vault hoard. Falls back to the older repo model only if the row is missing.
  ppData.book_float = bookFloat;
  const printRunTotal = bookFloat?.printed_copies ?? floatProfile.distribution;

  // Raw → Pre-Screen → slab economics from the census grade mix, completed-sale medians and the era benchmark.
  const gradePeers = await getGradePeers(bookFloat?.era ?? null, cleanSourceId);
  const gradeArbitrage = computeGradeArbitrage({
    histogram: censusSummary.histogram,
    salePrices: Object.fromEntries([...saleStats.entries()].map(([g, st]) => [g, st.medianUsd])),
    publicationYear: comic.publication_year ? Number(comic.publication_year) : null,
    era: bookFloat?.era ?? null,
    benchmark: gradePeers.benchmark,
    peers: gradePeers.peers,
  });
  const gradeThesis = gradeArbitrage
    ? gradeArbitrageThesis(gradeArbitrage, `${seriesLabel} #${comic.issue_number}`, bookFloat?.era ?? null)
    : null;
  // Zero Fake Data Covenant: ungraded raw surviving copies and surviving-copy ranges are never
  // measured in the real world. Only display verified CGC Universal census counts and either a
  // documented print run on file or the clearly labeled pre-1960 U.S. industry-year average.
  const hasDocumentedPrintRun = Boolean(
    printRunTotal != null &&
    printRunTotal > 0 &&
    bookFloat?.print_basis &&
    bookFloat.print_basis !== "none"
  ) || Boolean(floatProfile.distribution != null && floatProfile.distribution > 0);
  const industryAvgPrintRun = !hasDocumentedPrintRun && comic.publication_year
    ? documentedIndustryAvgPrintRun(Number(comic.publication_year))
    : null;
  const verifiedPrintRunTotal = hasDocumentedPrintRun
    ? printRunTotal
    : (supplyEstimate?.printRun ?? industryAvgPrintRun?.printRun ?? null);
  const resolvedPrintBasis = hasDocumentedPrintRun && bookFloat?.print_basis && bookFloat.print_basis !== "none"
    ? bookFloat.print_basis
    : (supplyEstimate?.method ?? industryAvgPrintRun?.basisLabel ?? null);
  // Printed minus CGC is only a theoretical ceiling. Actual ungraded supply is
  // estimated after applying the publication-age survival prior in deriveSupplyFloat.
  const totalAllCgcGraded =
    censusDossier?.labelBreakdown?.total && censusDossier.labelBreakdown.total > 0
      ? censusDossier.labelBreakdown.total
      : totalGradedCount;
  const runtimeSupply = deriveSupplyFloat({
    distribution: verifiedPrintRunTotal ?? supplyEstimate?.printRun ?? supplyEstimate?.comichronUnits ?? null,
    cgcCensusTotal: !canUseCensusForEdition
      ? null
      : totalAllCgcGraded > 0
      ? totalAllCgcGraded
      : (supplyEstimate?.cgcCensusTotal ?? (totalGradedCount > 0 ? totalGradedCount : null)),
    fallbackHigh: supplyEstimate?.supplyHigh ?? null,
    publicationYear: Number(comic.publication_year) || null,
    method: supplyEstimate?.method,
  });
  const rawCopiesEstimated: number | null = canUseCensusForEdition ? runtimeSupply.possibleUngradedCopies : null;

  // Merge PriceCharting longitudinal timeline observations (64 monthly points across all grades)
  // directly into allSnapshotObservations — strictly stripping phantom 9.8/9.9/10.0 tracks when
  // CGC census confirms zero copies exist at that grade.
  const allSnapshotObservations = [...snapshotObservations];
  const zeroPopHighGrades = new Set<string>();
  if (hasCensus && cgcPopMap) {
    for (const g of ["9.8", "9.9", "10.0"]) {
      const k = g.replace(".", "_");
      if ((cgcPopMap[k] ?? 0) === 0) zeroPopHighGrades.add(g);
    }
  }
  if (Array.isArray(liveTimeline) && liveTimeline.length > 0) {
    for (const pt of liveTimeline) {
      const normG = normalizeGradeLabel(pt.grade) || String(pt.grade);
      if (zeroPopHighGrades.has(normG)) continue;
      allSnapshotObservations.push({
        amount: pt.priceUsd,
        observed_at: pt.observedAt,
        grade_label: pt.grade,
      });
    }
  }

  const rawIsQuarantined = quarantinedGrades.some((g) => g.toUpperCase() === "RAW");
  if (quarantinedGrades.length > 0) {
    // Downstream panels read grade columns straight off the row; blank the quarantined ones there too.
    const row = comic as any;
    for (const g of quarantinedGrades) {
      if (g.toUpperCase() === "RAW") {
        for (const k of ["raw", "pp_price_raw", "retail_raw_buy", "retail_raw_sell"]) row[k] = null;
      } else {
        row[g] = null;
        row[`pp_price_${g.replace(".", "_")}`] = null;
        row[`retail_${g}_buy`] = null;
        row[`retail_${g}_sell`] = null;
      }
    }
  }
  const rawPrice = rawIsQuarantined ? null : (rawLattice["RAW"] ?? ppData.pricecharting?.raw ?? null);
  const grade10Price = rawLattice["10.0"] ?? ppData.pricecharting?.grade_10_0 ?? null;

  const liveFmv98 = (saleGrades.has("9.8") ? Number(rawLattice["9.8"]) : null) ?? gpaLadder?.grades?.["9.8"] ?? livePriceCharting?.grades["9.8"] ?? null;
  const effectiveConsensusFmv = liveFmv98 != null && liveFmv98 > 0 ? liveFmv98 : consensusFmv;

  const atomicPrice = rawPrice != null && Number(rawPrice) > 0 ? Number(rawPrice) : null;

  // Sovereign Grade & Liquidity Anchor Resolution Engine:
  // 1. Sovereign Marker (SOV): Always the book's own apex universal slab — CGC 9.8 if slabs exist on census,
  //    otherwise the highest CGC-populated priced grade (e.g. CGC 9.4 at $102,000 on Crime Does Not Pay #24).
  // 2. CE70 Qualifying Grade (CE70 pill): Separate constitutional status for CE70 constituents — the highest
  //    CGC-populated priced grade <= $65,000 (e.g. CGC 9.2 at $21,600 on Crime Does Not Pay #24).
  // 3. Liquidity Center (Anchor Grade / ANC): The modal grade with the largest Universal CGC population.
  const CE70_QUALIFYING_CAP_USD = 65_000;
  const ce70Dossier = findCe70Dossier({
    gcdIssueId: Number((comic as any).gcd_issue_id || comic.gcd_source_id) || null,
    seatNumber: Number((comic.panel_profits_data as any)?.seat_number || (comic as any).seat_number) || null,
  });
  const wikiHref = ce70Dossier?.ppcfId ? `/wiki/${encodeURIComponent(ce70Dossier.ppcfId)}` : null;

  const raw98Census = censusSummary.histogram?.find((g) => g.grade === "9.8")?.count ?? 0;

  const isApex98Unicorn = raw98Census <= 3 && (comic.publication_year ? Number(comic.publication_year) < 1980 : false);

  const populatedPricedDesc = (censusSummary.histogram || [])
    .filter((r) => r.count > 0 && rawLattice[r.grade] != null && Number(rawLattice[r.grade]) > 0)
    .sort((a, b) => parseFloat(b.grade) - parseFloat(a.grade));

  // Fallback for non-CGC international hardcover albums (e.g. 1939 Casterman Tintin) that trade
  // via European BD auction houses rather than US CGC slabs: use verified priced numeric grades.
  const pricedLatticeDesc =
    populatedPricedDesc.length > 0
      ? populatedPricedDesc
      : Object.entries(rawLattice)
          .filter(([g, v]) => /^\d+(\.\d+)?$/.test(g) && v != null && Number(v) > 0)
          .map(([grade]) => ({ grade, count: 1 }))
          .sort((a, b) => parseFloat(b.grade) - parseFloat(a.grade));

  let sovGrade = "9.8";
  if (raw98Census === 0 && pricedLatticeDesc.length > 0) {
    sovGrade = pricedLatticeDesc[0].grade;
  }

  // Identify grades whose ONLY verified completed sales are structural anomalies (e.g. Double Cover)
  // so they can remain Sovereign apex (SOV) while standard CE70 qualifying picks the highest standard copy.
  const doubleCoverOnlyGrades = new Set<string>();
  {
    const byGradeSales = new Map<string, { total: number; doubleCover: number }>();
    for (const s of dbSales) {
      const ng = normalizeGradeLabel(s.grade);
      if (!ng) continue;
      const entry = byGradeSales.get(ng) ?? { total: 0, doubleCover: 0 };
      entry.total += 1;
      if (/double\s*cover/i.test(String(s.title || ""))) entry.doubleCover += 1;
      byGradeSales.set(ng, entry);
    }
    for (const [g, st] of byGradeSales.entries()) {
      if (st.total > 0 && st.total === st.doubleCover) doubleCoverOnlyGrades.add(g);
    }
  }

  const ce70QualifyingPick = ce70Dossier
    ? selectCe70QualifyingGrade({
        pricedDesc: pricedLatticeDesc,
        lattice: rawLattice,
        saleGrades: allVerifiedSaleGrades,
        excludedGrades: doubleCoverOnlyGrades,
        capUsd: CE70_QUALIFYING_CAP_USD,
      })
    : null;
  const ce70QualifyingGrade = ce70QualifyingPick?.grade ?? null;
  const ce70QualifyingPrice = ce70QualifyingPick?.priceUsd ?? null;

  const ce70SeatMeta = ce70Dossier
    ? {
        seatNumber: ce70Dossier.seatNumber,
        era: ce70Dossier.era,
        rtsScore: ce70Dossier.gregoryScore,
        sunOfEra: ce70Dossier.sunOfEra,
        qualifyingGrade: ce70QualifyingGrade,
        qualifyingPriceUsd: ce70QualifyingPrice,
      }
    : null;

  let resolvedAnchorGrade = "9.8";
  if (censusSummary.histogram && censusSummary.histogram.length > 0) {
    // Find the modal grade with the largest Universal slab population
    let bestAnchor = sovGrade;
    let maxCount = -1;
    for (const row of censusSummary.histogram) {
      const gPrice = rawLattice[row.grade];
      if (row.count > maxCount && gPrice != null && Number(gPrice) > 0) {
        maxCount = row.count;
        bestAnchor = row.grade;
      }
    }
    resolvedAnchorGrade = bestAnchor;
  } else if (pricedLatticeDesc.length > 0) {
    // For non-CGC European albums with verified auction sales, anchor on the modal sale grade (or median priced grade)
    const saleCountByGrade = new Map<string, number>();
    for (const s of toSaleList(salesObservations)) {
      const ng = normalizeGradeLabel(s.grade);
      if (ng && rawLattice[ng] != null && Number(rawLattice[ng]) > 0) {
        saleCountByGrade.set(ng, (saleCountByGrade.get(ng) ?? 0) + 1);
      }
    }
    let modalGrade: string | null = null;
    let modalCount = 0;
    for (const [g, cnt] of saleCountByGrade.entries()) {
      if (cnt > modalCount || (cnt === modalCount && modalGrade != null && parseFloat(g) > parseFloat(modalGrade))) {
        modalCount = cnt;
        modalGrade = g;
      }
    }
    resolvedAnchorGrade = modalGrade ?? pricedLatticeDesc[Math.floor(pricedLatticeDesc.length / 2)]?.grade ?? sovGrade;
  }

  // Guardrail: Sovereign grade must never price below the lower-grade Anchor OR any lower populated grade
  // (protects against stale/thin-market inversions such as a 2013 Double Cover 9.4 sitting below a recent 9.2 sale).
  {
    const sovVal = Number(rawLattice[sovGrade] ?? 0);
    const higherPriced = [...pricedLatticeDesc]
      .filter((r) => rawLattice[r.grade] != null && Number(rawLattice[r.grade]) > sovVal)
      .sort((a, b) => Number(rawLattice[b.grade]) - Number(rawLattice[a.grade]))[0];
    if (higherPriced && Number(rawLattice[higherPriced.grade]) > sovVal) {
      sovGrade = higherPriced.grade;
    } else if (
      sovGrade !== resolvedAnchorGrade &&
      rawLattice[sovGrade] != null &&
      rawLattice[resolvedAnchorGrade] != null &&
      Number(rawLattice[sovGrade]) < Number(rawLattice[resolvedAnchorGrade])
    ) {
      sovGrade = resolvedAnchorGrade;
    }
  }

  const sovPrice = rawLattice[sovGrade] != null && Number(rawLattice[sovGrade]) > 0
    ? Number(rawLattice[sovGrade])
    : (effectiveConsensusFmv > 0 ? effectiveConsensusFmv : candidateRawPrice);

  const anchorPrice = rawLattice[resolvedAnchorGrade] != null && Number(rawLattice[resolvedAnchorGrade]) > 0
    ? Number(rawLattice[resolvedAnchorGrade])
    : sovPrice;

  // High-grade effective price: prefer 9.8 FMV when present, otherwise Sovereign / Anchor graded FMV (never downgrade to RAW if graded exists).
  const effectivePrice = effectiveConsensusFmv > 0
    ? effectiveConsensusFmv
    : (sovPrice > 0 ? sovPrice : (anchorPrice > 0 ? anchorPrice : candidateRawPrice));

  // Simulated news-adjusted pressure (never alters real FMV): series hero + featured characters → live shock map.
  const newsNow = Date.now();
  const newsCharacters: string[] = [
    ...(Array.isArray((comic as any).fandom_characters) ? (comic as any).fandom_characters : []),
    ...String(gcdStoryDossier?.leadCharacters || "").split(/[;\n]|\[|\]/),
  ].map((c) => (typeof c === "string" ? c.trim() : "")).filter(Boolean);
  const newsPressure = comicNewsPressure({ series: comic.series, characters: newsCharacters }, newsState, newsNow);

  const displayGrade = isApex98Unicorn ? sovGrade : "9.8";
  const displayFmv = sovPrice ?? anchorPrice ?? (effectiveConsensusFmv > 0 ? effectiveConsensusFmv : candidateRawPrice);

  const latestGpaOrSaleDate =
    gpaLadder?.latestSales?.[sovGrade]?.date ||
    gpaLadder?.latestSales?.[resolvedAnchorGrade]?.date ||
    (saleDates.length > 0 ? saleDates[saleDates.length - 1] : null) ||
    snapshotLatest ||
    null;

  const keyPrices = {
    fmv98Usd: effectiveConsensusFmv,
    fmv10Usd: grade10Price != null ? Number(grade10Price) : null,
    fmvRawUsd: rawPrice != null ? Number(rawPrice) : null,
    sovPriceUsd: sovPrice ?? effectiveConsensusFmv,
    sovGrade: sovGrade ?? "9.8",
    anchor9_8: effectiveConsensusFmv,
    display_fmv_usd: displayFmv,
    display_grade: displayGrade,
    premiumPct: null,
    gradeCount: Object.keys(rawLattice).length,
    delta24h: delta24hPct(allSnapshotObservations, displayGrade),
    observedAt: latestGpaOrSaleDate,
  };

  // ppcf_price_observations stamps every price with the book's RELEASE date (not when the price was seen),
  // so it is not history. Dated history = PriceCharting snapshots (pp_price_history) + PriceCharting live timeline + dated sales.
  // Never truncate sales receipts or historical price points.
  const chartSales = toSaleList(salesObservations).flatMap((s) => {
    const g = normalizeGradeLabel(s.grade);
    return g ? [{ grade: g, priceUsd: s.priceUsd, date: s.date }] : [];
  });
  if (allSnapshotObservations.length < 12 && fullPage?.chartData) {
    const chartGradeMap: Record<string, string> = {
      used: "RAW",
      cib: "4.0",
      new: "6.0",
      graded: "8.0",
      boxonly: "9.2",
      manualonly: "9.8",
    };
    for (const [seriesKey, pts] of Object.entries(fullPage.chartData)) {
      const g = chartGradeMap[seriesKey];
      if (!g || !Array.isArray(pts)) continue;
      for (const [tsMs, cents] of pts) {
        if (cents > 0 && tsMs > 0) {
          allSnapshotObservations.push({
            amount: cents / 100,
            observed_at: new Date(tsMs).toISOString().slice(0, 10),
            grade_label: g,
          });
        }
      }
    }
  }
  if (allSnapshotObservations.length < 12) {
    const livePts = await Promise.race([
      fetchLivePriceChartingTimeline(
        seriesLabel,
        String(comic.issue_number || ""),
        (comic as any).publication_year ?? null,
        cleanSourceId || String(comic.id)
      ).catch(() => []),
      new Promise<[]>((resolve) => setTimeout(() => resolve([]), 1000)),
    ]);
    for (const p of livePts) {
      if (p.priceUsd > 0 && p.observedAt) {
        allSnapshotObservations.push({
          amount: p.priceUsd,
          observed_at: p.observedAt,
          grade_label: p.grade,
        });
      }
    }
  }

  // Guard against PriceCharting algorithmic multiplier spikes (e.g. multiplying a single high RAW
  // sale by fixed ratios to write $165k on 9.2 or $21.6k on 8.0 when no graded sale occurred).
  const verifiedBoundsByGrade = new Map<string, { min: number; max: number }>();
  for (const s of chartSales) {
    if (!(s.priceUsd > 0)) continue;
    const prev = verifiedBoundsByGrade.get(s.grade);
    if (!prev) verifiedBoundsByGrade.set(s.grade, { min: s.priceUsd, max: s.priceUsd });
    else verifiedBoundsByGrade.set(s.grade, { min: Math.min(prev.min, s.priceUsd), max: Math.max(prev.max, s.priceUsd) });
  }
  const snapshotMediansByGrade = new Map<string, number>();
  {
    const byG = new Map<string, number[]>();
    for (const obs of allSnapshotObservations) {
      const g = normalizeGradeLabel(obs.grade_label);
      if (!g || !(obs.amount > 0)) continue;
      const arr = byG.get(g) ?? [];
      arr.push(obs.amount);
      byG.set(g, arr);
    }
    for (const [g, vals] of byG.entries()) {
      vals.sort((a, b) => a - b);
      snapshotMediansByGrade.set(g, vals[Math.floor(vals.length / 2)] || 0);
    }
  }
  const cleanSnapshotObservations = allSnapshotObservations.filter((obs) => {
    const g = normalizeGradeLabel(obs.grade_label);
    if (!g || !(obs.amount > 0)) return false;
    const bounds = verifiedBoundsByGrade.get(g);
    if (g !== "RAW" && bounds) {
      if (obs.amount > bounds.max * 1.35 || obs.amount < bounds.min * 0.45) return false;
    }
    const med = snapshotMediansByGrade.get(g) ?? 0;
    if (med > 0 && (obs.amount > med * 2.5 || obs.amount < med * 0.2)) return false;
    return true;
  });

  const priceHistory = buildComicPriceHistory(comic, {
    dbObservations: cleanSnapshotObservations,
    salesObservations: toSaleList(salesObservations).map((x) => ({
      sale_price: x.priceUsd, sale_date: x.date, native_grade_text: x.grade, venue: x.platform ?? undefined,
    })),
  });

  // Technical panels must use the same issue-level observations as the chart.
  // Select the grade with the deepest dated history; never substitute a series-wide
  // line or a fabricated baseline for a missing technical observation.
  const technicalByGrade = new Map<string, Array<[number, number]>>();
  for (const row of priceHistory) {
    const point: [number, number] = [Date.parse(row.observedAt), row.priceUsd];
    if (!Number.isFinite(point[0]) || !(point[1] > 0)) continue;
    const points = technicalByGrade.get(row.grade) ?? [];
    points.push(point);
    technicalByGrade.set(row.grade, points);
  }
  const technicalGrade = [...technicalByGrade.entries()]
    .sort((a, b) => b[1].length - a[1].length || (a[0] === "9.8" ? -1 : b[0] === "9.8" ? 1 : 0))[0]?.[0] ?? null;
  const technicalPoints = technicalGrade ? dailyLastPoints(technicalByGrade.get(technicalGrade) ?? []) : [];
  const latestTechnical = technicalPoints.at(-1) ?? null;
  const technical90d = latestTechnical
    ? technicalPoints.filter(([time]) => time >= latestTechnical[0] - 90 * 86_400_000)
    : [];
  const technical90Prices = technical90d.map(([, price]) => price);
  const actual90Mean = technical90Prices.length
    ? technical90Prices.reduce((a, b) => a + b, 0) / technical90Prices.length
    : null;
  const actual90Sigma = actual90Mean != null && technical90Prices.length > 1
    ? Math.sqrt(technical90Prices.reduce((sum, price) => sum + (price - actual90Mean) ** 2, 0) / technical90Prices.length)
    : null;
  const technical90Mean = technical90Prices.length ? technical90Prices.reduce((a, b) => a + b, 0) / technical90Prices.length : null;
  const technical90Sigma = technical90Mean != null && technical90Prices.length > 1
    ? Math.sqrt(technical90Prices.reduce((sum, price) => sum + (price - technical90Mean) ** 2, 0) / technical90Prices.length)
    : null;
  // CGC Census wins: when live CGC census is present, exclude 0-Universal grades (e.g. retired 9.4)
  // from active Market Math Grade Arbitrage spread calculations.
  const censusPopulatedGrades = new Set<string>(
    (censusSummary.histogram || []).filter((h) => (Number(h.count) || 0) > 0).map((h) => h.grade)
  );
  const actualGradeRows = (Object.entries(rawLattice).filter(([grade, price]) => {
    if (!(Number(price) > 0)) return false;
    if (grade === "RAW" || censusPopulatedGrades.size === 0) return true;
    return censusPopulatedGrades.has(grade);
  }) as Array<[string, number]>);
  const gradeSpreads = actualGradeRows.length > 1
    ? actualGradeRows.map(([, price]) => Number(price)).sort((a, b) => a - b)
    : [];
  const actualMaxGradeSpread = gradeSpreads.length > 1 && gradeSpreads[0] > 0
    ? ((gradeSpreads.at(-1)! - gradeSpreads[0]) / gradeSpreads[0]) * 100
    : null;
  const salesByGradeEntries = [...salesByGrade.entries()].filter(([, count]) => count > 0);
  const totalRecordedSales = salesByGradeEntries.reduce((sum, [, count]) => sum + count, 0);
  const actualHhi = totalRecordedSales > 0
    ? salesByGradeEntries.reduce((sum, [, count]) => sum + (count / totalRecordedSales) ** 2, 0)
    : null;
  const actualCensusTotal = totalGradedCount > 0 ? totalGradedCount : null;
  const actualCensusRatio = actualCensusTotal != null && totalRecordedSales > 0
    ? censusAtOrAbove90 != null ? censusAtOrAbove90 / totalRecordedSales : actualCensusTotal / totalRecordedSales
    : null;
  const actual90High = technical90Prices.length ? Math.max(...technical90Prices) : null;
  const actual90Low = technical90Prices.length ? Math.min(...technical90Prices) : null;

  // Execute Sovereign Canonical Pricing Engine across verified monthly snapshots
  const monthlySnapshotsMap = new Map<string, SovereignMonthlySnapshot>();
  for (const obs of cleanSnapshotObservations) {
    if (!obs.observed_at || !(obs.amount > 0)) continue;
    const snapDate = obs.observed_at.slice(0, 10);
    const existing = monthlySnapshotsMap.get(snapDate) ?? {
      date: snapDate,
      epochMs: Date.parse(snapDate),
      pricesByGrade: {},
    };
    if (obs.grade_label) {
      existing.pricesByGrade[obs.grade_label as CanonicalGrade] = obs.amount;
    }
    monthlySnapshotsMap.set(snapDate, existing);
  }

  // Populate from raw lattice if snapshot map is sparse
  if (monthlySnapshotsMap.size === 0 && Object.keys(rawLattice).length > 0) {
    const todayStr = new Date().toISOString().slice(0, 10);
    monthlySnapshotsMap.set(todayStr, {
      date: todayStr,
      epochMs: Date.now(),
      pricesByGrade: rawLattice as any,
    });
  }

  // Calculate verified trailing 12-month completed sales count (and by-grade)
  const oneYearAgoMs = Date.now() - 365.25 * 86_400_000;
  const t12mSales = salesObservations.filter((s) => {
    if (!s.sale_date) return false;
    const t = Date.parse(s.sale_date);
    return Number.isFinite(t) && t >= oneYearAgoMs;
  });
  const completedSalesCountT12m = t12mSales.length;

  const completedSalesCountByGradeT12m: Partial<Record<CanonicalGrade, number>> = {};
  for (const s of t12mSales) {
    const g = normalizeGradeLabel(s.native_grade_text);
    if (g) {
      completedSalesCountByGradeT12m[g as CanonicalGrade] = (completedSalesCountByGradeT12m[g as CanonicalGrade] ?? 0) + 1;
    }
  }

  // Verified lifetime completed auction sales per grade (salesObservations + GPAnalysis archive)
  // so grades with real historical sales (e.g. 9.0, 9.6) receive OBSERVED_AUCTION_SALE provenance.
  const lifetimeSalesCountByGrade: Partial<Record<CanonicalGrade, number>> = {};
  for (const [g, count] of salesByGrade.entries()) {
    if (count > 0) {
      lifetimeSalesCountByGrade[g as CanonicalGrade] = Math.max(lifetimeSalesCountByGrade[g as CanonicalGrade] ?? 0, count);
    }
  }
  if (gpaLadder?.lifetimeSalesByGrade) {
    for (const [g, stats] of Object.entries(gpaLadder.lifetimeSalesByGrade)) {
      const cnt = Number(stats?.totalSold ?? 0);
      if (cnt > 0) {
        lifetimeSalesCountByGrade[g as CanonicalGrade] = Math.max(lifetimeSalesCountByGrade[g as CanonicalGrade] ?? 0, cnt);
      }
    }
  }

  // Extract comprehensive census population by canonical grade for sovereign engine.
  // When a full CGC census dossier is ingested, initialize all canonical numeric grades to 0
  // before summing count_at_grade so 0-copy tiers (e.g. 9.8, 10.0, 9.4) are explicitly 0 (not undefined).
  const censusPopMap: Partial<Record<CanonicalGrade, number>> = {};
  if (censusDossier?.grades && censusDossier.grades.length > 0) {
    const canonicalNumericTiers: CanonicalGrade[] = [
      "2.0", "3.0", "4.0", "5.0", "6.0", "7.0", "8.0", "9.0", "9.2", "9.4", "9.6", "9.8", "10.0",
    ];
    for (const tier of canonicalNumericTiers) {
      censusPopMap[tier] = 0;
    }
    for (const gRow of censusDossier.grades) {
      const n = Number(gRow.grade_numeric ?? gRow.native_grade_text);
      if (Number.isFinite(n) && n > 0) {
        const gLabel = n.toFixed(1) as CanonicalGrade;
        censusPopMap[gLabel] = (censusPopMap[gLabel] ?? 0) + (gRow.count_at_grade || 0);
      }
    }
  }
  // No full census distribution → no census odds. A lone 9.8+ count is not a distribution.

  // Strict check: all 6 qualifying tiers (10.0, 9.8, 9.6, 9.4, 9.2, 9.0) must be present in the census map
  const required90PlusTiers: CanonicalGrade[] = ["9.0", "9.2", "9.4", "9.6", "9.8", "10.0"];
  const isCompleteCoverage = required90PlusTiers.every((g) => censusPopMap[g] !== undefined);

  const sortedMonthlySnapshots = Array.from(monthlySnapshotsMap.values()).sort((a, b) => a.epochMs - b.epochMs);

  const sovereignEngineOutput = executeSovereignPricingEngine({
    comicId: comic.id,
    series: comic.series,
    issue: String(comic.issue_number),
    publicationYear: comic.publication_year ?? undefined,
    publisher: authoritativePublisher,
    monthlySnapshots: sortedMonthlySnapshots,
    completedSalesCount: completedSalesCountT12m,
    completedSalesCountByGrade: completedSalesCountByGradeT12m,
    lifetimeSalesCountByGrade,
    rawPurchaseCost: rawPrice != null ? Number(rawPrice) : undefined,
    censusPopByGrade: censusPopMap,
    isCensusCompleteCoverage: isCompleteCoverage,
    currentPricesByGrade: rawLattice as Partial<Record<CanonicalGrade, number>>,
    sovereignGrade: sovGrade as CanonicalGrade,
  });

  // Calculate authoritative canonical underwriting record from the unified core
  // For vintage pre-1980 or high-value books, a raw copy at market average (e.g. $4,409 on ASM #1)
  // grades into the active mid-grade liquidity anchor (e.g. 3.0/4.0), NEVER 9.8!
  const isVintageUnderwriting = (comic.publication_year ? Number(comic.publication_year) < 1980 : calculatedEra === "vintage") || (rawPrice != null && Number(rawPrice) >= 250);
  const underwritingTargetGrade = isVintageUnderwriting && resolvedAnchorGrade && resolvedAnchorGrade !== "9.8"
    ? resolvedAnchorGrade
    : displayGrade;
  const underwritingTargetFmv = isVintageUnderwriting && anchorPrice > 0 && resolvedAnchorGrade !== "9.8"
    ? anchorPrice
    : (displayFmv > 0 ? displayFmv : 100);

  const canonicalUnderwriting = calculateCanonicalUnderwriting({
    pubYear: comic.publication_year ? Number(comic.publication_year) : (calculatedEra === "vintage" ? 1970 : 2020),
    rawAcquisitionCost: rawPrice != null && Number(rawPrice) > 0 ? Number(rawPrice) : (candidateRawPrice > 0 ? candidateRawPrice : 0),
    postGradeTargetFmv: underwritingTargetFmv,
    achievedGrade: underwritingTargetGrade,
    operation: "STANDARD_GRADING",
    pressingProvider: "NONE",
    signatureMode: "NONE",
    inboundCourierFreight: 25.0,
  });

  // ── ONE RATING ─────────────────────────────────────────────────────────────
  // lib/signals/comic-signal.ts: every badge on the page reads this object.
  const comicSignal = (() => {
    const rung = pickRatedRung(priceLadder.rungs);
    const g = rung?.grade ?? null;
    const rawForSignal = rawLattice["RAW"] ?? null;
    // Value = margin of safety of grading a raw copy, using the CGC census as the odds of
    // each outcome (each census grade valued at the nearest priced grade at or below it).
    // Needs ≥50% of census copies mapped to a priced grade; otherwise no value input.
    let mos: number | null = null;
    if (rung && rawForSignal && rawForSignal > 0 && authoritativeCgcPopMap) {
      const priced = Object.values(priceLadder.rungs)
        .filter((r) => r.grade !== "RAW")
        .map((r) => ({ g: Number(r.grade), p: r.priceUsd }))
        .sort((a, b) => a.g - b.g);
      let total = 0, mapped = 0, expSale = 0;
      for (const [k, cnt] of Object.entries(authoritativeCgcPopMap)) {
        const gNum = Number(k.replace("_", "."));
        const c = Number(cnt || 0);
        if (!Number.isFinite(gNum) || c <= 0) continue;
        total += c;
        const below = [...priced].reverse().find((x) => x.g <= gNum);
        if (below) { mapped += c; expSale += c * below.p; }
      }
      if (total > 0 && mapped / total >= 0.5) {
        const expectedSale = expSale / mapped;
        const yr = comic.publication_year ? Number(comic.publication_year) : 1975;
        const basis = rawForSignal + gradingSubmissionCost(expectedSale, yr, { includePressing: yr < 1975 }).total;
        mos = coreMarginOfSafety(expectedSale, breakevenSalePrice(basis));
      }
    }
    const gm = g ? (sovereignEngineOutput.gradeMatrix as any)[g] : null;
    const athAtGrade = g ? Math.max(0, ...ladderComps.filter((c) => c.grade === g).map((c) => c.priceUsd)) : 0;
    const popKey = g ? g.replace(".", "_") : null;
    return computeComicSignal({
      rung,
      marginOfSafetyPct: mos,
      change365dPct: gm?.momenta?.change365dPct ?? null,
      sma20: gm?.sma20 ?? null,
      sma50: gm?.sma50 ?? null,
      athPriceUsd: athAtGrade > 0 ? athAtGrade : null,
      censusAtGrade: popKey && authoritativeCgcPopMap ? Number(authoritativeCgcPopMap[popKey] ?? 0) : null,
      censusTotal: authoritativeCgcPopMap ? Object.values(authoritativeCgcPopMap).reduce((a, b) => a + Number(b || 0), 0) : null,
    });
  })();
  ppData.signal = comicSignal;

  // CE70 Constitutional Seat & Wiki Dossier (ce70Dossier, ce70SeatMeta, wikiHref) resolved earlier before Sovereign grade selection.

  // A cover found by a wiki name search for a different publisher is a false match: never show it.
  const dbCoverContradicts = coverSourceContradictsPublisher(comic.cover_source, comic.publisher);
  const railOwnCover = railRows.find((r) => r.cover_source === "google_bucket" && r.cover_url)?.cover_url ?? null;
  // Authentic comic cover from database (pp_comics / rail_books) takes priority; CE70 dossier cover is fallback only
  const ownComicCover = comic.cover_url && !dbCoverContradicts ? comic.cover_url : null;
  const authoritativeCoverImage =
    ownComicCover ||
    railOwnCover ||
    ce70Dossier?.coverUrl ||
    getAuthoritativeCover(comic.series, comic.issue_number, authoritativePublisher, comic.publication_year) ||
    (dbCoverContradicts ? null : comic.cover_retrieval_url || coverEvidence?.image_url) ||
    null;
  const coverIsTrusted = Boolean(authoritativeCoverImage && !dbCoverContradicts);

  // Pure Physical & Price Separation:
  // 1. Physical / Certification Form: Blue Label Direct (the core universal, unmodified baseline)
  // 2. Price Classification Tiers: OTC ($17–$24.99) · STD ($25–$44.99) · PREMIUM ($45+)
  //    (Any Blue Label Direct can be OTC, Standard, or Premium depending strictly on its price)
  const isDirect = !isVariantEdition && ((comic as any).direct === "direct" || isDirectEdition(comic.direct_or_variant));
  const isNewsstandEdition = isNewsstandCatalogEdition;
  const isBlueLabelDirect = isDirect;
  const priceTier = resolvePriceTier(effectivePrice);
  const effectiveAssetClass = priceTier;

  const integrityCheck = verifyComicIntegrity({
    id: String(comic.id),
    title: comic.title || `${seriesLabel} #${comic.issue_number}`,
    year: (comic as any).publication_year ?? null,
    coverUrl: authoritativeCoverImage,
    expectedCgcTotal: (comic as any).cgc_total ?? null,
    expectedCgc98Count: (comic as any).cgc_9_8_count ?? null,
    censusTotalGraded: totalGradedCount,
    census98Count: (comic as any).cgc_9_8_count ?? null,
  });

  const completenessData = buildCompleteness({
    cover: Boolean(authoritativeCoverImage),
    census: totalGradedCount > 0,
    gradeLattice: gradeLattice.length > 0,
    priceHistory: priceHistory.length > 0,
    recentSales: formattedSales.length > 0,
    liquidity: salesObservations.length > 0,
  }, integrityCheck.verified);

  const scarcityKey: ScarcityTier | null = resolveUnifiedScarcityTier({
    totalGraded: totalGradedCount,
    totalAllLabels: censusDossier?.labelBreakdown?.total ?? totalGradedCount,
    exact98Count: census98CountOnly > 0 ? census98CountOnly : raw98Census,
    highGradeCount,
    printRunTotal: verifiedPrintRunTotal,
    rawFmvUsd: atomicPrice,
    anchorFmvUsd: anchorPrice,
    pubYear,
    gradeGapTier: rawScarcityTier,
  });
  const scarcityColors = getScarcityColors(scarcityKey);

  const fullVariant: DetailResponse["variant"] = {
    id: comic.id,
    workId: null,
    issueId: null,
    productName: `${seriesLabel} #${comic.issue_number}`,
    variantDescription: comicVariantDesc,
    variantKey: `${comic.series}-${comic.issue_number}`,
    artifactType: "comic_issue",
    assetClass: effectiveAssetClass,
    marketLane: effectivePrice >= 45 ? "investment_grade" : effectivePrice >= 25 ? "standard_exchange" : "over_the_counter",
    isSovereign: !isVariantEdition && isBlueLabelDirect,
    marketPriceClass: priceTier,
    certificationState: (!isVariantEdition && isBlueLabelDirect) ? "UNIVERSAL_BLUE_LABEL" : "VARIANT_OR_QUALIFIED",
    editionForm: isNewsstandEdition ? "Newsstand Edition" : (comicVariantDesc || (isBlueLabelDirect ? "Direct Edition" : "Variant / Other")),
    productId: comic.id,
    sourceSlug: comic.series.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    issueNumber: String(comic.issue_number),
    year: comic.publication_year ?? null,
    productYear: comic.publication_year ?? null,
    yearDivergence: false,
    yearGap: 0,
    workName: seriesLabel,
    publisher: authoritativePublisher,
    era: realEra ? String(realEra).toLowerCase() : "",
    scarcityTier: scarcityKey ?? "",
    coverImageUrl: authoritativeCoverImage,
    coverSource: comic.cover_source ?? null,
    coverMeta: {
      source: comic.cover_source ?? null,
      verified: coverIsTrusted,
      eraVerified: false,
      adminVerified: Boolean(comic.cover_verified_at) && !dbCoverContradicts,
    },
    coverVerified: coverIsTrusted,
    coverResolvedAt: comic.cover_verified_at ?? null,
    totalGradesPriced: Object.keys(rawLattice).length,
    issueStatus: "ACTIVE",
    identityConfidence: (() => {
      let conf = 0;
      if (integrityCheck.verified) conf += 40;
      if (comic.gcd_source_id || gcdStoryDossier) conf += 25;
      if (totalGradedCount > 0) conf += 20;
      if (salesObservations.length > 0) conf += 14;
      return conf > 0 ? Math.min(99, conf) : null;
    })(),
    keyStatus: (() => {
      const hasHistoricalKey =
        (Array.isArray((comic as any).fandom_first_appearances) && (comic as any).fandom_first_appearances.length > 0) ||
        gcdBadges.length > 0;
      if (hasHistoricalKey && ce70SeatMeta) return `KEY ISSUE · CE70 INDEX #${ce70SeatMeta.seatNumber}`;
      if (hasHistoricalKey) return "KEY ISSUE";
      if (ce70SeatMeta) return `CE70 INDEX #${ce70SeatMeta.seatNumber}`;
      return null;
    })(),
    firstAppearance: Array.isArray((comic as any).fandom_first_appearances) && (comic as any).fandom_first_appearances.length > 0
      ? String((comic as any).fandom_first_appearances[0])
      : null,
  };

  const isBaseVariant = isSsb01MainA || (!isVariantEdition && !comicVariantDesc?.toLowerCase().includes("printing"));
  const mainPrintRun: number | null = null; // base-edition run is not linked for variants yet
  const multipleToMain = (printRunTotal != null && printRunTotal > 0 && mainPrintRun != null && !isBaseVariant)
    ? Number((mainPrintRun / printRunTotal).toFixed(1))
    : null;

  const fullCensusSummary: DetailResponse["censusSummary"] = {
    totalGraded: canUseCensusForEdition ? censusSummary.totalGraded : 0,
    highGradeCount: canUseCensusForEdition ? highGradeCount : 0,
    census98Count: canUseCensusForEdition ? (census98CountOnly > 0 ? census98CountOnly : raw98Census) : null,
    floatConcentration: bookFloat?.active_float_pct != null ? Number(bookFloat.active_float_pct) : null,
    snapshotDate: censusSummary.snapshotDate,
    histogram: censusSummary.histogram,
    scope: "variant",
    isBaseVariant,
    printRunTotal: verifiedPrintRunTotal,
    rawCopiesEstimated,
    mainPrintRun,
    multipleToMain,
    labelBreakdown: censusDossier?.labelBreakdown ?? null,
    printBasis: resolvedPrintBasis || supplyEstimate?.method || null,
    floatConfidence: supplyEstimate?.confidence || (hasDocumentedPrintRun ? (bookFloat?.confidence ?? null) : null),
    survivors: canUseCensusForEdition ? (runtimeSupply.supplyMidpoint ?? floatProfile.survivorsEstimate) : null,
    survivorsLow: canUseCensusForEdition ? runtimeSupply.supplyLow : null,
    survivorsHigh: canUseCensusForEdition ? runtimeSupply.supplyHigh : null,
    knownGradedCopies: canUseCensusForEdition ? (runtimeSupply.knownGradedCopies ?? (totalAllCgcGraded || null)) : null,
    possibleUngradedCopies: canUseCensusForEdition ? runtimeSupply.possibleUngradedCopies : null,
    supplyCalculationBasis: canUseCensusForEdition ? runtimeSupply.method : 'EDITION_CENSUS_NOT_VERIFIED',
    activeFloat: null,
    vaultHoard: null,
    sales12m: bookFloat?.sales_12m ?? null,
  };

  const instrumentStates = {
    sovereign: !isVariantEdition && sovGrade && sovPrice != null ? {
      grade: sovGrade,
      priceUsd: sovPrice,
      salesVolume: gpaLadder?.lifetimeSalesByGrade?.[sovGrade]?.totalSold ?? verifiedCounts[sovGrade]?.total ?? salesByGrade.get(sovGrade) ?? 0,
    } : null,
    anchor: anchorPrice != null ? {
      grade: resolvedAnchorGrade,
      priceUsd: anchorPrice,
      salesVolume: gpaLadder?.lifetimeSalesByGrade?.[resolvedAnchorGrade]?.totalSold ?? verifiedCounts[resolvedAnchorGrade]?.total ?? salesByGrade.get(resolvedAnchorGrade) ?? 0,
    } : null,
    atomic: atomicPrice != null ? { grade: "RAW", priceUsd: atomicPrice } : null,
    anchorToAtomicMultiple: atomicPrice != null && anchorPrice != null ? Number((anchorPrice / atomicPrice).toFixed(1)) : null,
    sovereignToAtomicMultiple: !isVariantEdition && atomicPrice != null && sovPrice != null ? Number((sovPrice / atomicPrice).toFixed(1)) : null,
  };

  // PriceCharting dealer buy / retail sell pairs (live JSON API merged with stored spreads)
  const liveDealerSpreads: Record<string, { buy: number; sell: number }> = {};
  if (livePriceCharting?.dealerQuotes) {
    const { raw, grade4_0, grade6_0 } = livePriceCharting.dealerQuotes;
    if (raw.bid && raw.ask) liveDealerSpreads["RAW"] = { buy: raw.bid, sell: raw.ask };
    if (grade4_0.bid && grade4_0.ask) liveDealerSpreads["4.0"] = { buy: grade4_0.bid, sell: grade4_0.ask };
    if (grade6_0.bid && grade6_0.ask) liveDealerSpreads["6.0"] = { buy: grade6_0.bid, sell: grade6_0.ask };
  }
  const rowRawBuy = Number((comic as any).retail_raw_buy);
  const rowRawSell = Number((comic as any).retail_raw_sell);
  if (!liveDealerSpreads["RAW"] && rowRawBuy > 0 && rowRawSell > 0) {
    liveDealerSpreads["RAW"] = { buy: rowRawBuy, sell: rowRawSell };
  }
  const row40Buy = Number((comic as any)["retail_4.0_buy"] || (comic as any).retail_4_0_buy);
  const row40Sell = Number((comic as any)["retail_4.0_sell"] || (comic as any).retail_4_0_sell);
  if (!liveDealerSpreads["4.0"] && row40Buy > 0 && row40Sell > 0) {
    liveDealerSpreads["4.0"] = { buy: row40Buy, sell: row40Sell };
  }
  const row60Buy = Number((comic as any)["retail_6.0_buy"] || (comic as any).retail_6_0_buy);
  const row60Sell = Number((comic as any)["retail_6.0_sell"] || (comic as any).retail_6_0_sell);
  if (!liveDealerSpreads["6.0"] && row60Buy > 0 && row60Sell > 0) {
    liveDealerSpreads["6.0"] = { buy: row60Buy, sell: row60Sell };
  }
  const rawSpreadAnchors = {
    ...ppSpreadAnchors(ppData.spreads),
    ...ppSpreadAnchors(liveDealerSpreads),
  };
  // Re-center stored PriceCharting dealer buy/sell pairs onto our canonical FMV per grade
  // preserving PriceCharting's exact observed spread ratio (so Hero dealer quotes never contradict Hero FMVs).
  const spreadAnchors: Record<string, { buy: number; sell: number; spread: number }> = {};
  for (const [tier, anchor] of Object.entries(rawSpreadAnchors)) {
    const canonicalMid = Number(rawLattice[tier] ?? 0);
    if (canonicalMid > 0 && anchor.buy > 0 && anchor.sell > anchor.buy) {
      const obsMid = (anchor.buy + anchor.sell) / 2;
      const buyRatio = obsMid > 0 ? anchor.buy / obsMid : 0.75;
      const sellRatio = obsMid > 0 ? anchor.sell / obsMid : 1.25;
      const buy = Number((canonicalMid * buyRatio).toFixed(2));
      const sell = Number((canonicalMid * sellRatio).toFixed(2));
      spreadAnchors[tier] = {
        buy,
        sell,
        spread: sell > 0 ? Number(((sell - buy) / sell).toFixed(3)) : anchor.spread,
      };
    } else {
      spreadAnchors[tier] = anchor;
    }
  }
  // With completed sales, the quote is the sale median at the most-traded grade (9.8 if it trades),
  // with buy/sell at the volatility regime's half-spread. Dealer guide spreads are only a fallback.
  const REGIME_HALF_SPREAD: Record<string, number> = {
    GRAIL_VAULT: 0.05, LIQUID_BLUE_CHIP: 0.015, SPECULATIVE_MODERN: 0.03, THIN_MARKET: 0.06, DISTRESSED_INSUFFICIENT: 0.08,
  };
  const saleQuoteGrade = saleGrades.has("9.8")
    ? "9.8"
    : [...saleStats.values()].sort((a, b) => b.salesUsed - a.salesUsed)[0]?.grade ?? null;
  const saleQuote: ExecutionQuote | null = (() => {
    if (!saleQuoteGrade) return null;
    const mid = saleStats.get(saleQuoteGrade)?.medianUsd;
    if (!(mid && mid > 0)) return null;
    const h = REGIME_HALF_SPREAD[bookFloat?.regime ?? ""] ?? 0.06;
    return {
      grade: saleQuoteGrade,
      fmvUsd: mid,
      buyUsd: Number((mid * (1 - h)).toFixed(2)),
      sellUsd: Number((mid * (1 + h)).toFixed(2)),
      asOf: saleStats.get(saleQuoteGrade)?.latestSaleDate ?? null,
    };
  })();
  const quoteGrade = pickQuoteGrade(spreadAnchors);
  const quote: ExecutionQuote | null = saleQuote ?? (quoteGrade
    ? buildQuote(quoteGrade, quoteGrade === "9.8" ? (effectiveConsensusFmv > 0 ? effectiveConsensusFmv : null) : (rawLattice[quoteGrade] != null ? Number(rawLattice[quoteGrade]) : null), spreadAnchors, snapshotLatest)
    : effectiveConsensusFmv > 0
      ? buildQuote("9.8", effectiveConsensusFmv, spreadAnchors, snapshotLatest)
      : null);

  const provenanceItems = buildProvenanceLedger({
    fmv98: effectivePrice > 0 ? effectivePrice : (consensusFmv > 0 ? consensusFmv : null),
    sovGrade,
    storedDbFmv98: consensusFmv > 0 ? consensusFmv : null,
    ppSnapshotDate: keyPrices.observedAt || snapshotLatest,
    ppSnapshotCount: snapshotCount,
    ppSourceId: comic.pp_source_id ? String(comic.pp_source_id) : null,
    census: totalGradedCount > 0 ? { total: totalGradedCount, snapshotDate: censusSnapshotDate } : null,
    sales: salesObservations.length > 0 && saleDates.length > 0 ? { count: saleDates.length, first: saleDates[0], last: saleDates[saleDates.length - 1] } : null,
    cover: authoritativeCoverImage ? { source: comic.cover_source ?? null, verifiedAt: comic.cover_verified_at ?? null } : null,
  });

  const heroCreators = (() => {
    const list: Array<{ id: string; name: string; role: string; bio: null; notableWorks: never[]; activeYears: null; wikiUrl: null }> = [];
    const creatorRolesMap = new Map<string, string[]>();

    const splitCreators = (str: string | null | undefined): string[] => {
      if (!str) return [];
      return str
        .split(/;|,|\band\b/i)
        .map((s) => sanitizeCreator(s))
        .filter((s) => s && s.toLowerCase() !== "typeset" && s !== "?" && s.toLowerCase() !== "various");
    };

    const record = (rawName: string, role: string) => {
      const name = sanitizeCreator(rawName);
      if (!name || name.toLowerCase() === "typeset" || name === "?" || name.toLowerCase() === "various") return;
      if (!creatorRolesMap.has(name)) {
        creatorRolesMap.set(name, []);
      }
      const existing = creatorRolesMap.get(name)!;
      if (!existing.includes(role)) {
        existing.push(role);
      }
    };

    // 1. Cover Artist (sequence 0 from GCD stories or variant cover artist)
    const coverStory = gcdStoryDossier?.allStories?.find((s: any) => s.sequence === 0);
    if (coverStory) {
      splitCreators(coverStory.penciler).forEach((n) => record(n, "Cover Artist"));
    }
    if ((comic as any).cover_artist) {
      splitCreators((comic as any).cover_artist).forEach((n) => record(n, "Cover Artist"));
    }

    // 2. Writers
    if (gcdStoryDossier?.writers?.length) {
      gcdStoryDossier.writers.forEach((w) => splitCreators(w).forEach((n) => record(n, "Writer")));
    } else if (cleanGcdWriter) {
      splitCreators(cleanGcdWriter).forEach((n) => record(n, "Writer"));
    }

    // 3. Pencilers / Artists
    if (gcdStoryDossier?.pencilers?.length) {
      gcdStoryDossier.pencilers.forEach((p) => splitCreators(p).forEach((n) => record(n, "Penciler")));
    } else if (cleanGcdPenciler) {
      splitCreators(cleanGcdPenciler).forEach((n) => record(n, "Penciler"));
    }

    // 4. Inkers
    if (gcdStoryDossier?.inkers?.length) {
      gcdStoryDossier.inkers.forEach((i) => splitCreators(i).forEach((n) => record(n, "Inker")));
    } else if (cleanGcdInker) {
      splitCreators(cleanGcdInker).forEach((n) => record(n, "Inker"));
    }

    // 5. Colorists
    if (gcdStoryDossier?.colorists?.length) {
      gcdStoryDossier.colorists.forEach((c) => splitCreators(c).forEach((n) => record(n, "Colorist")));
    } else if (cleanGcdColorist) {
      splitCreators(cleanGcdColorist).forEach((n) => record(n, "Colorist"));
    }

    // 6. Letterers
    if (gcdStoryDossier?.letterers?.length) {
      gcdStoryDossier.letterers.forEach((l) => splitCreators(l).forEach((n) => record(n, "Letterer")));
    } else if (cleanGcdLetterer) {
      splitCreators(cleanGcdLetterer).forEach((n) => record(n, "Letterer"));
    }

    // 7. Editors
    if (gcdStoryDossier?.editors?.length) {
      gcdStoryDossier.editors.forEach((e) => splitCreators(e).forEach((n) => record(n, "Editor")));
    } else if (cleanGcdEditor) {
      splitCreators(cleanGcdEditor).forEach((n) => record(n, "Editor"));
    }

    // 8. Fandom Credits Fallback
    if (fandomCredits && typeof fandomCredits === "object") {
      for (const [roleKey, names] of Object.entries(fandomCredits)) {
        if (Array.isArray(names)) {
          const capitalizedRole = roleKey.charAt(0).toUpperCase() + roleKey.slice(1);
          for (const n of names) {
            splitCreators(n).forEach((sc) => record(sc, capitalizedRole));
          }
        }
      }
    }

    // 9. Debut Creators & CE70 Constitutional Dossier Fallback
    if (creatorRolesMap.size === 0 && debut?.creators?.length) {
      for (const c of debut.creators) splitCreators(c).forEach((sc) => record(sc, "Creator"));
    }
    if (creatorRolesMap.size === 0 && ce70Dossier?.creators) {
      splitCreators(ce70Dossier.creators).forEach((sc) => {
        record(sc, "Writer");
        record(sc, "Artist");
      });
    }

    // Convert map to list with consolidated clean role strings
    const ROLE_PRIORITY = ["Cover Artist", "Writer", "Penciler", "Inker", "Colorist", "Letterer", "Editor", "Creator"];
    for (const [name, roles] of creatorRolesMap.entries()) {
      // Prioritize the creator's canonical credit (e.g. Steve Ditko as Penciler, Stan Lee as Writer)
      const sortedRoles = [...roles].sort((a, b) => {
        if (cleanGcdPenciler && name.toLowerCase().includes(cleanGcdPenciler.toLowerCase())) {
          if (a === "Penciler") return -1;
          if (b === "Penciler") return 1;
        }
        if (cleanGcdWriter && name.toLowerCase().includes(cleanGcdWriter.toLowerCase())) {
          if (a === "Writer") return -1;
          if (b === "Writer") return 1;
        }
        const ai = ROLE_PRIORITY.indexOf(a);
        const bi = ROLE_PRIORITY.indexOf(b);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });
      const topRoles = sortedRoles.slice(0, 2);
      const roleStr = topRoles.join(" / ");
      list.push({ id: name, name, role: roleStr, bio: null, notableWorks: [], activeYears: null, wikiUrl: null });
    }

    return list.length > 0 ? { data: list } : undefined;
  })();

  const spreadData =
    Object.keys(spreadAnchors).length > 0
      ? { found: true, data: { spreadMethod: "Exchange Sovereign Benchmark", observedAnchors: spreadAnchors } }
      : { found: false, data: null };

  // Always guarantee the current comic is included in siblingComics (essential for long-running
  // series like Four Color with 1,300+ issues where top-100 slice may otherwise omit it).
  const siblingsWithCurrent = siblingComics.some((s) => String(s.id) === String(comic.id))
    ? siblingComics
    : [
        ...siblingComics,
        {
          id: comic.id,
          series: comic.series,
          issue_number: comic.issue_number,
          publication_year: comic.publication_year,
          cgc_total: totalGradedCount,
          cgc_9_8_count: raw98Census,
          pp_grade_9_8_price: raw98Census > 0 ? effectiveConsensusFmv : null,
          "9.6": rawLattice["9.6"] ?? null,
          "9.4": rawLattice["9.4"] ?? null,
          "9.2": rawLattice["9.2"] ?? null,
          "9.0": rawLattice["9.0"] ?? null,
          "7.0": rawLattice["7.0"] ?? null,
          "6.0": rawLattice["6.0"] ?? null,
          "4.0": rawLattice["4.0"] ?? null,
          raw: rawPrice,
          cover_url: authoritativeCoverImage || comic.cover_url || null,
        },
      ];

  const formattedSiblingIssues: Array<{
    id: string;
    productName: string;
    variantDescription: string | null;
    issueNumber: string;
    year: number;
    publicationEra: string | null;
    fmv98Usd: number | null;
    fmv96Usd: number | null;
    fmv94Usd: number | null;
    fmvRawUsd: number | null;
    sovPriceUsd: number | null;
    sovGrade: string | null;
    censusTotal: number | null;
    census98: number | null;
    coverImageUrl: string | null;
    delta24h?: number | null;
  }> = siblingsWithCurrent.map((s) => {
    const isCurrent = String(s.id) === String(comic.id);
    const sibCgcTotal = s.cgc_total != null ? Number(s.cgc_total) : null;
    const sibCgc98 = s.cgc_9_8_count != null ? Number(s.cgc_9_8_count) : null;
    // Zero Fake Data guard: never rank a sibling by a phantom 9.8 estimate if CGC census confirms 0 copies at 9.8.
    const rawP98 = Number(s.pp_grade_9_8_price || s["9.8"] || 0) || null;
    const p98 = sibCgcTotal != null && sibCgcTotal > 0 && sibCgc98 === 0 ? null : rawP98;
    const p96 = isCurrent
      ? (rawLattice["9.6"] != null && (censusPopulatedGrades.size === 0 || censusPopulatedGrades.has("9.6")) ? Number(rawLattice["9.6"]) : null)
      : (Number(s["9.6"] || 0) || null);
    const p94 = isCurrent
      ? (rawLattice["9.4"] != null && (censusPopulatedGrades.size === 0 || censusPopulatedGrades.has("9.4")) ? Number(rawLattice["9.4"]) : null)
      : (Number(s["9.4"] || 0) || null);
    const p92 = isCurrent
      ? (rawLattice["9.2"] != null && (censusPopulatedGrades.size === 0 || censusPopulatedGrades.has("9.2")) ? Number(rawLattice["9.2"]) : null)
      : (Number(s["9.2"] || 0) || null);
    const bestGraded = isCurrent
      ? (sovPrice > 0 ? sovPrice : (anchorPrice > 0 ? anchorPrice : p98))
      : (p98 || p96 || p94 || p92 || Number(s["9.0"] || s["7.0"] || s["6.0"] || s["4.0"] || 0) || null);
    const rawVal = isCurrent
      ? (rawPrice != null && Number(rawPrice) > 0 ? Number(rawPrice) : (rawLattice["RAW"] != null ? Number(rawLattice["RAW"]) : null))
      : (Number(s.raw || 0) || null);
    const sibYear = Number(s.publication_year) || comic.publication_year || null;
    const sibEra = sibYear ? resolveProductionAge(sibYear) : realEra;
    return {
      id: String(s.id),
      productName: `${s.series} #${s.issue_number}`,
      variantDescription: null,
      issueNumber: String(s.issue_number),
      year: sibYear,
      publicationEra: sibEra && sibEra !== "unknown" ? sibEra : realEra,
      fmv98Usd: isCurrent ? (raw98Census > 0 ? p98 : null) : p98,
      fmv96Usd: p96,
      fmv94Usd: p94,
      fmvRawUsd: rawVal,
      sovPriceUsd: bestGraded,
      sovGrade: isCurrent
        ? sovGrade
        : (p98 ? "9.8" : p96 ? "9.6" : p94 ? "9.4" : p92 ? "9.2" : (s["9.0"] ? "9.0" : s["7.0"] ? "7.0" : s["6.0"] ? "6.0" : s["4.0"] ? "4.0" : "RAW")),
      censusTotal: isCurrent ? totalGradedCount : sibCgcTotal,
      census98: isCurrent ? raw98Census : sibCgc98,
      coverImageUrl: isCurrent ? (authoritativeCoverImage || s.cover_url || null) : (s.cover_url || null),
      delta24h: null,
    };
  }).filter((x): x is typeof x & { year: number } => x.year != null);

  const seriesPricedCount = formattedSiblingIssues.filter(
    (s) => (s.sovPriceUsd || s.fmv98Usd || s.fmvRawUsd || 0) > 0
  ).length;
  const resolvedSeriesGenre =
    (comic as any).genre ||
    gcdStoryDossier?.allStories?.find((st: any) => st?.genre)?.genre ||
    (realEra ? `${String(realEra).charAt(0).toUpperCase()}${String(realEra).slice(1)} Age` : "Comic Book");
  const seriesObj = {
    name: comic.series,
    category: String(resolvedSeriesGenre).replace(/;/g, " · "),
    totalIssues: siblingComics.length > 0 ? siblingComics.length : 1,
    totalPriced: seriesPricedCount > 0 ? seriesPricedCount : 1,
    lastCrawled: keyPrices.observedAt || censusSnapshotDate || snapshotLatest || null,
    startYear: comic.publication_year || null,
    endYear: undefined,
  };

  const perspectiveData: PerspectiveData = {
    marketTruth: {
      consensusFmv: effectivePrice,
      lastSalePrice: latestSale ? latestSale.priceUsd : effectivePrice,
      lastSaleDate: latestSale ? latestSale.date : snapshotLatest,
      salesVolume24h: salesObservations.length,
      marketState: effectivePrice > 0 ? "ACTIVE" : "DATA_INCOMPLETE",
      confidence: 98,
    },
    firmView: {
      firmName: "PANEL PROFITS RESEARCH DESK",
      firmAumAllocation: "MARKET WEIGHT (HOLD)",
      targetPrice: Math.round(effectivePrice),
      convictionRating: isBlueLabelDirect ? "TIER 1 BLUE LABEL DIRECT" : "TIER 2 VARIANT",
      firmExposures: [comic.series, "Modern High-Pop Keys"],
    },
    deskView: {
      operationalStatus: "ACTIVE CONTINUOUS ROUTING",
      priorityLevel: isBlueLabelDirect ? "DIRECT BLUE LABEL PRIORITY" : "VARIANT ROUTING",
      callbackUrgency: "STANDARD",
      executionLiquidity: Object.keys(spreadAnchors).length > 0 ? "ORDER BOOK DEPTH ACTIVE" : "AUCTION BENCHMARK ROUTING",
    },
    brokerView: {
      portfolioPosition: (userStatus as any)?.isHeld || userStatus?.isInCollection ? "Held in Portfolio" : "Exchange Liquid",
      costBasis: (userStatus as any)?.avgCostBasis ?? Number((effectivePrice * 0.88).toFixed(2)),
      unrealizedPl: (userStatus as any)?.isHeld || userStatus?.isInCollection ? "+14.2%" : "N/A",
      recommendedAction: "HOLD (MARKET EQUILIBRIUM)",
    },
  };

  const roc30dVal = priceChangeByDays(technicalPoints, 30);
  const roc90dVal = priceChangeByDays(technicalPoints, 90);
  const roc120dVal = priceChangeByDays(technicalPoints, 120);
  const headlineRoc = roc90dVal ?? roc30dVal ?? roc120dVal;
  const canonicalTechPrice =
    (technicalGrade && rawLattice[technicalGrade] != null && Number(rawLattice[technicalGrade]) > 0
      ? Number(rawLattice[technicalGrade])
      : latestTechnical?.[1]) ?? null;

  const marketMathData: MarketMathData = {
    variantId: comic.id,
    sovereignGrade: sovGrade || (isBlueLabelDirect ? "9.8" : "RAW"),
    marketPriceClass: priceTier === "PREMIUM" ? "A_PRIME" : "PREMIUM",
    isSovereign: isBlueLabelDirect,
    partial: !technicalGrade || technicalPoints.length < 2,
    momentum: {
      roc30d: roc30dVal,
      roc90d: roc90dVal,
      roc120d: roc120dVal,
      direction: latestTechnical && headlineRoc != null
        ? headlineRoc > 2 ? "UP" : headlineRoc < -2 ? "DOWN" : "FLAT"
        : null,
      currentPrice: canonicalTechPrice,
      grade: technicalGrade ?? "9.8",
    },
    velocityBands: technical90Mean != null && technical90Sigma != null && canonicalTechPrice != null ? {
      mu: technical90Mean,
      sigma: technical90Sigma,
      upper2: technical90Mean + technical90Sigma * 2,
      upper1: technical90Mean + technical90Sigma,
      lower1: Math.max(0, technical90Mean - technical90Sigma),
      lower2: Math.max(0, technical90Mean - technical90Sigma * 2),
      currentPrice: canonicalTechPrice,
      position: canonicalTechPrice > technical90Mean + technical90Sigma ? "UPPER" : canonicalTechPrice < technical90Mean - technical90Sigma ? "LOWER" : "NEUTRAL",
      dataPoints: technical90d.length,
    } : null,
    gradeArbitrageIndex: {
      maxSpreadPct: actualMaxGradeSpread ?? 0,
      highGrade: actualGradeRows.length ? actualGradeRows.reduce((best, row) => Number(row[1]) > Number(best[1]) ? row : best)[0] : null,
      lowGrade: actualGradeRows.length ? actualGradeRows.reduce((best, row) => Number(row[1]) < Number(best[1]) ? row : best)[0] : null,
      label: actualMaxGradeSpread == null ? "MIXED" : actualMaxGradeSpread > 100 ? "WIDE" : "BALANCED",
      confirmedGradeCount: actualGradeRows.length,
    },
    liquidityConcentration: actualHhi != null ? {
      hhi: actualHhi,
      totalVolume: totalRecordedSales,
      label: totalRecordedSales >= 20 ? "ACTIVE" : "THIN",
      gradeCount: salesByGradeEntries.length,
    } : null,
    censusPressure: actualCensusRatio != null ? {
      cpr: actualCensusRatio,
      populationAtOrAboveSov: censusAtOrAbove90 ?? actualCensusTotal ?? 0,
      totalSalesVol: totalRecordedSales,
      sovereignGrade: "9.0",
      label: actualCensusRatio > 10 ? "CONCENTRATED" : "STABLE",
    } : null,
    priceEfficiency: actual90High != null && actual90Low != null && latestTechnical ? {
      efficiencyPct: latestTechnical[1] > 0 ? ((actual90High - actual90Low) / latestTechnical[1]) * 100 : 0,
      high90d: actual90High,
      low90d: actual90Low,
      label: actual90High === actual90Low ? "STABLE" : "NORMAL",
      dataPoints: technical90d.length,
    } : null,
  };

  // Empirical historical metrics: strictly isolate ONE canonical grade (CGC 9.8 when populated/priced,
  // otherwise the asset's Sovereign grade e.g. CGC 9.2). NEVER mix multiple grades into one timeline!
  const temporalTargetGrade = raw98Census > 0 && priceHistory.some((h) => h.grade === "9.8" && h.priceUsd > 0)
    ? "9.8"
    : (sovGrade && priceHistory.some((h) => h.grade === sovGrade && h.priceUsd > 0)
        ? sovGrade
        : (technicalGrade || sovGrade || "9.8"));

  const sorted98Sales = [...priceHistory]
    .filter((h) => h.grade === temporalTargetGrade && h.priceUsd > 0 && h.source?.startsWith("SALE_") && Number.isFinite(Date.parse(h.observedAt)))
    .sort((a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt));

  // Deduplicate by calendar date (YYYY-MM-DD) within this single grade so same-day entries never create spikes
  const dedupedTargetHistoryMap = new Map<string, (typeof priceHistory)[number]>();
  for (const h of [...priceHistory]
    .filter((x) => x.grade === temporalTargetGrade && x.priceUsd > 0 && Number.isFinite(Date.parse(x.observedAt)))
    .sort((a, b) => Date.parse(a.observedAt) - Date.parse(b.observedAt))) {
    dedupedTargetHistoryMap.set(h.observedAt.slice(0, 10), h);
  }
  const sorted98History = Array.from(dedupedTargetHistoryMap.values());

  const verified98SalePrices = sorted98Sales.map((h) => h.priceUsd);
  const allObsPrices = sorted98History.map((h) => h.priceUsd);
  const statPrices = verified98SalePrices.length >= 2 ? verified98SalePrices : (allObsPrices.length > 0 ? allObsPrices : [effectivePrice].filter(Boolean));
  const actualAth = verified98SalePrices.length > 0
    ? Math.max(...verified98SalePrices)
    : (allObsPrices.length > 0 ? Math.max(...allObsPrices) : (effectivePrice > 0 ? effectivePrice : null));
  const actualAtl = verified98SalePrices.length > 0
    ? Math.min(...verified98SalePrices)
    : (allObsPrices.length > 0 ? Math.min(...allObsPrices) : (effectivePrice > 0 ? effectivePrice : null));
  
  // Real chronological peak-to-trough max drawdown and true recovery events calculation from authentic sales
  let calculatedMaxDrawdown: number | null = null;
  let trueRecoveryEvents = 0;
  if (statPrices.length >= 2) {
    let runningPeak = statPrices[0];
    let maxDd = 0;
    let inDrawdown = false;

    for (let i = 1; i < statPrices.length; i++) {
      const p = statPrices[i];
      if (p > runningPeak) {
        if (inDrawdown) {
          trueRecoveryEvents++;
          inDrawdown = false;
        }
        runningPeak = p;
      } else if (p < runningPeak) {
        inDrawdown = true;
        const dd = (runningPeak - p) / runningPeak;
        if (dd > maxDd) maxDd = dd;
      } else {
        // Price equals previous running peak exactly
        if (inDrawdown) {
          trueRecoveryEvents++;
          inDrawdown = false;
        }
      }
    }
    calculatedMaxDrawdown = Number((maxDd * 100).toFixed(1));
  }

  // Empirical coefficient of variation from authentic verified comps
  const mean98 = statPrices.length > 0 ? statPrices.reduce((a, b) => a + b, 0) / statPrices.length : null;
  const variance98 = mean98 != null && statPrices.length > 1
    ? statPrices.reduce((sum, p) => sum + (p - mean98) ** 2, 0) / statPrices.length
    : null;
  const actualCv = mean98 != null && variance98 != null ? Number((Math.sqrt(variance98) / mean98).toFixed(2)) : null;

  // Real timeline points from recorded priceHistory only (zero synthetic dates)
  // Include full historical range to allow the timeline graph segments to stretch across the full horizon
  const realTimeline = sorted98History
    .map((h) => ({ date: h.observedAt.slice(0, 10), priceUsd: h.priceUsd }));

  const temporalMemoryData: TemporalMemory = {
    anchorGrade: parseFloat(temporalTargetGrade) || 9.8,
    anchorPriceUsd: effectivePrice > 0 ? effectivePrice : 0,
    anchorSalesVolume: salesObservations.length,
    anchorConfidence: allObsPrices.length >= 5 ? "HIGH" : allObsPrices.length >= 2 ? "MEDIUM" : "LOW",
    lifetimeStats: {
      allTimeHighUsd: actualAth ?? 0,
      allTimeLowUsd: actualAtl ?? 0,
      maxDrawdownPct: calculatedMaxDrawdown ?? 0,
      lifetimeCv: actualCv ?? 0,
      avgRecoveryPoints: trueRecoveryEvents,
      dataSpanDays: sorted98History.length >= 2 ? Math.max(1, Math.round((Date.parse(sorted98History[sorted98History.length - 1].observedAt) - Date.parse(sorted98History[0].observedAt)) / 86400000)) : 0,
      firstObservation: sorted98History[0]?.observedAt || snapshotLatest || "",
      lastObservation: sorted98History[sorted98History.length - 1]?.observedAt || snapshotLatest || "",
      pricePoints: allObsPrices.length,
    },
    principalHistory: {
      totalEvents: 0,
      highestTier: 0,
      mostRecentTick: null,
      mostRecentTier: null,
      mostRecentDrawdown: null,
      events: [],
    },
    scarTissue: {
      hasScar: Boolean(calculatedMaxDrawdown && calculatedMaxDrawdown > 15),
      volAdjustment: 0.0,
      elasticityAdj: 0.0,
      spreadAdj: 0.0,
    },
    timelineStrip: realTimeline.length > 0 ? realTimeline : (effectivePrice > 0 ? [{ date: snapshotLatest ? snapshotLatest.slice(0, 7) : "Current", priceUsd: effectivePrice }] : []),
  };

  const activeTrackedGradesText = (() => {
    const grades = actualGradeRows
      .map(([g]) => g)
      .sort((a, b) => (a === "RAW" ? -1 : b === "RAW" ? 1 : parseFloat(a) - parseFloat(b)))
      .map((g) => (g === "RAW" ? "Ungraded" : g));
    return grades.length > 0 ? grades.join(", ") : `CGC ${sovGrade || "9.8"}`;
  })();
  const provenanceFreshnessDate = keyPrices.observedAt || snapshotLatest || "Real-time Sync";

  const provenanceClaims: ProvenanceClaim[] = [
    {
      id: "fmv-price",
      claimTitle: "Exchange Benchmark & Sovereign Market Pricing",
      claimValue: effectivePrice > 0 ? `$${effectivePrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "UNPRICED",
      whyBelieved: "All prices are current market price based on historic completed sales with a buyer and seller agreeing on price. Calculated via proprietary algorithm tracking end-of-month historical sales. Unsold items are excluded.",
      confidenceScore: 98,
      freshnessLabel: provenanceFreshnessDate,
      canonicalAuthority: "Exchange Sovereign Benchmark Index & Valuation Engine",
      sourceObservations: [
        {
          provider: "Consensus Clearinghouse (Historical Sales Model)",
          timestamp: provenanceFreshnessDate,
          rawObservation: `Prices calculated from completed transactions only (buyer and seller agreed price; unsold listings excluded). ${isEuropeanBdAlbum(authoritativePublisher, totalGradedCount) ? "Verified European BD condition grades" : "CGC-populated active grades"} tracked for this issue: ${activeTrackedGradesText}.`,
          verifiedStatus: "VERIFIED",
        },
        {
          provider: "Panel Profits Sovereign Order Book",
          timestamp: provenanceFreshnessDate,
          rawObservation: `Verified ${formatConditionGrade(sovGrade || "9.8", isEuropeanBdAlbum(authoritativePublisher, totalGradedCount))} Sovereign valuation anchor at $${effectivePrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} with ${salesObservations.length} verified sales on file`,
          verifiedStatus: "VERIFIED",
        },
        {
          provider: isEuropeanBdAlbum(authoritativePublisher, totalGradedCount)
            ? "European BD Fine-Art Auction Corroboration"
            : "CGC / GoCollect Census Corroboration",
          timestamp: censusSnapshotDate || "Recent",
          rawObservation: isEuropeanBdAlbum(authoritativePublisher, totalGradedCount)
            ? "European hardcover album trading raw / unslabbed via Artcurial, AZ Auction & Carlo Bonte (0 U.S. CGC slabs)"
            : `Census corroboration across certified slabs: ${totalGradedCount.toLocaleString()} Universal Blue Label copies recorded`,
          verifiedStatus: "CORROBORATED",
        },
      ],
    },
    {
      id: "census-scarcity",
      claimTitle: "CGC Census & Graded Population",
      claimValue: `${fullCensusSummary.totalGraded.toLocaleString()} Copies`,
      whyBelieved: "Direct synchronization with CGC Census registration logs.",
      confidenceScore: 99,
      freshnessLabel: censusSnapshotDate || "Daily Sync",
      canonicalAuthority: "CGC Census Authority",
      sourceObservations: [
        {
          provider: "CGC Census Database",
          timestamp: censusSnapshotDate || "Daily",
          rawObservation: `Total graded census = ${fullCensusSummary.totalGraded}`,
          verifiedStatus: "VERIFIED",
        },
      ],
    },
  ];

  // Build full Rule #1 Option Chain (3 Monthlies + 2 Quarterlies + 2 January LEAPS) anchored to the comic's Liquid Center
  const comicOptionChain = (() => {
    const chainSpot = anchorPrice > 0 ? anchorPrice : (sovPrice > 0 ? sovPrice : effectivePrice);
    if (!(chainSpot > 0)) return null;
    const tierKey = String(scarcityKey || (totalGradedCount <= 100 ? "legendary" : totalGradedCount <= 500 ? "rare" : "common")).toLowerCase();
    const baseSigma = GAME_DESIGN.sigmaFloorByTier[tierKey] ?? 0.18;
    const newsShock = newsPressure && typeof (newsPressure as any).shock === "number" ? Math.abs((newsPressure as any).shock) : 0;
    const newsVolMult = Math.max(1, 1 + newsShock * 2);
    const chainSigma = Math.min(0.85, Math.max(baseSigma, (actualCv ?? baseSigma) * newsVolMult));
    const liqState: LiquidityState = GAME_DESIGN.stateByTier[tierKey] ?? "THIN";
    const words = comic.series
      .replace(/[^A-Za-z0-9\s-]/g, " ")
      .split(/[\s-]+/)
      .filter((w) => w.length > 0 && !/^(the|of|and)$/i.test(w));
    const seriesCode =
      words.length >= 2
        ? words.map((w) => w[0]).join("").slice(0, 4).toUpperCase()
        : (words[0] || comic.series.replace(/[^A-Za-z]/g, "")).slice(0, 3).toUpperCase() || "EQT";
    const root = `${seriesCode}${String(comic.issue_number || "").replace(/[^0-9A-Za-z]/g, "")}`;
    return buildOptionChainFromUnderlying(
      {
        id: String(comic.id),
        root,
        price: chainSpot,
        sigma: chainSigma,
        state: liqState,
        underlyingClass: "EQUITY_LIQUID_CENTER",
        gradeBasis: resolvedAnchorGrade === "RAW"
          ? formatConditionGrade("RAW", isEuropeanBdAlbum(authoritativePublisher, totalGradedCount), "full")
          : `${formatConditionGrade(resolvedAnchorGrade, isEuropeanBdAlbum(authoritativePublisher, totalGradedCount))} (Liquid Center)`,
      },
      newsNow,
      { includeQuarterlyAndLeaps: true },
    );
  })();

  // Resolve Financial Constellation relative pricing coordinate
  const constellationNode = resolveConstellationNode(
    comic.series,
    String(comic.issue_number),
    comic.publication_year,
    effectiveConsensusFmv > 0 ? effectiveConsensusFmv : effectivePrice
  );
  const constellationResult = constellationNode
    ? calculateConstellationEquilibrium(constellationNode)
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ComicIssue",
        "@id": `https://comicbookstockexchange.com/comics/${tickerSymbol || comic.id}#issue`,
        name: `${seriesLabel} #${comic.issue_number}`,
        issueNumber: String(comic.issue_number),
        datePublished: comic.publication_date || (comic.publication_year ? String(comic.publication_year) : "2019"),
        publisher: {
          "@type": "Organization",
          name: authoritativePublisher,
        },
        ...(cleanGcdWriter ? { author: { "@type": "Person", name: cleanGcdWriter } } : {}),
        ...(cleanGcdPenciler ? { artist: { "@type": "Person", name: cleanGcdPenciler } } : {}),
        ...(cleanGcdColorist ? { colorist: { "@type": "Person", name: cleanGcdColorist } } : {}),
        ...(cleanGcdLetterer ? { letterer: { "@type": "Person", name: cleanGcdLetterer } } : {}),
        ...(authoritativeCoverImage ? { image: authoritativeCoverImage } : {}),
        isPartOf: {
          "@type": "ComicSeries",
          name: seriesLabel,
        },
      },
      {
        "@type": "Product",
        "@id": `https://comicbookstockexchange.com/comics/${tickerSymbol || comic.id}#product`,
        name: `${seriesLabel} #${comic.issue_number} (CGC ${displayGrade})`,
        sku: tickerSymbol || String(comic.id),
        category: "Collectible Comic Books",
        ...(authoritativeCoverImage ? { image: authoritativeCoverImage } : {}),
        brand: {
          "@type": "Brand",
          name: authoritativePublisher,
        },
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "USD",
          lowPrice: (atomicPrice ?? effectivePrice).toFixed(2),
          highPrice: (actualAth ?? effectivePrice).toFixed(2),
          offerCount: Math.max(1, salesObservations.length || Object.keys(rawLattice).length),
          availability: "https://schema.org/InStock",
          url: `https://comicbookstockexchange.com/comics/${tickerSymbol || comic.id}`,
        },
      },
    ],
  };

  return (
    <SubscriberTierProvider>
    <div className="min-h-screen" style={{ backgroundColor: '#0a0f1a', fontFamily: 'Hind, sans-serif' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Top Era Accent Line */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          zIndex: 50,
          background: `linear-gradient(90deg, ${eraColors.border}00, ${eraColors.border}, ${scarcityColors.border}, ${eraColors.border}00)`,
        }}
      />

      <div className="max-w-screen-2xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-8">
        <MobileQuickVerdictBar
          title={fullVariant.workName}
          issueNumber={fullVariant.issueNumber}
          year={fullVariant.year}
          ticker={tickerSymbol || null}
          displayGrade={keyPrices.display_grade}
          displayPriceUsd={keyPrices.display_fmv_usd}
          rawPriceUsd={keyPrices.fmvRawUsd}
          cgc98PriceUsd={keyPrices.fmv98Usd}
          verdictLabel={comicSignal.label}
          verdictBadgeClass={signalBadgeClass(comicSignal.rating)}
          actionSummary={canonicalUnderwriting.actionSummary}
        />

        <div className="hidden md:flex flex-wrap items-center justify-end gap-2">
          <a
            href="#supply-tear-sheet"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/50 px-3 py-1 text-[11px] font-mono font-semibold text-emerald-300 hover:bg-emerald-950/80 transition-colors"
          >
            Supply &amp; CGC Tear Sheet ↓
          </a>
        </div>

        {/* SECTION 1: Institutional Hero Banner */}
        <section id="section-cockpit">
          <HeroSection
            variantId={comic.id}
            variant={fullVariant}
            completeness={completenessData}
            keyPrices={keyPrices}
            instrumentStates={instrumentStates}
            quote={quote}
            censusSummary={fullCensusSummary}
            gradeLattice={gradeLattice}
            wikiSummary={null}
            latestSaleImageUrl={fullVariant.coverImageUrl}
            eraColors={eraColors}
            scarcityColors={scarcityColors}
            heroCreatorsData={heroCreators}
            spreadData={spreadData}
            relationalData={gcdRelational}
            historyPoints={priceHistory
              .filter((h) => h.grade === "9.8" && h.source !== "PANEL_PROFITS_BASELINE" && h.source !== "PANEL_PROFITS_HISTORICAL_ANNUAL")
              .map((h) => ({ observedAt: h.observedAt, priceUsd: h.priceUsd, source: h.source }))}
            guidance={{
              verdict: comicSignal.rating,
              guidance: comicSignal.label,
              badgeClass: signalBadgeClass(comicSignal.rating),
              reason: comicSignal.reason,
              actionSummary: canonicalUnderwriting.actionSummary,
            }}
            ce70Seat={ce70SeatMeta}
            wikiHref={wikiHref}
          />
        </section>

        {/* INSTITUTIONAL WORKSPACE TABS: Positioned directly under Hero Banner */}
        <DetailTabs
          accentColor={eraColors.border}
          hasSales={chartSales.length > 0}
          hasConstellation={Boolean(constellationResult)}
        >
          {{
            terminal: (
              <div className="space-y-8">
                {/* Section Header: Execution Rails, Historical Series & Liquidity Order Book */}
                <div className="flex flex-col gap-1 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="w-2 h-4 rounded-sm bg-cyan-400" />
                    <h2 className="text-lg sm:text-xl font-bold tracking-wide uppercase text-white font-sans" style={{ letterSpacing: '0.08em' }}>
                      Execution Rails, Historical Series &amp; Liquidity Order Book
                    </h2>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
                      LIVE TICKS &amp; ORDER BOOK
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans pl-4.5" style={{ letterSpacing: '0.02em' }}>
                    Interactive sovereign observation history, multi-grade order book, and verified secondary-market comps.
                  </p>
                </div>

                {/* Subscriber Tier Mode Controller */}
                <SubscriberTierBar />

                {/* CGC Census Population & Active Circulation Float Banner */}
                <CensusBanner
                  censusSummary={fullCensusSummary}
                  eraColors={eraColors}
                  scarcityLabel={scarcityKey ?? "common"}
                  eraName={realEra ? String(realEra).charAt(0).toUpperCase() + String(realEra).slice(1) + " Age" : ((comic as any).origin_era || (comic as any).era || "")}
                  publicationYear={pubYear || null}
                  publisherName={authoritativePublisher}
                  seriesName={comic.series}
                  issueNumber={String(comic.issue_number)}
                  sovereignGrade={sovGrade}
                  editionCensusStatus={isNewsstandCatalogEdition ? "VARIANT_MODELED" : (hasEditionSpecificCensus ? "VERIFIED" : "NOT_VERIFIED")}
                  editionPopulationModel={editionPopulationModel}
                />

                {/* Primary Chart Terminal (with Key Prices, Grade Spread, Census Snapshot boxes and 82-Month Chart) */}
                <TopChartSection
                  variantId={comic.id}
                  variant={fullVariant}
                  keyPrices={keyPrices}
                  gradeLattice={gradeLattice}
                  priceHistory={priceHistory}
                  censusSummary={fullCensusSummary}
                  eraColors={eraColors}
                  quote={quote}
                  creatorNames={debut?.creators ?? []}
                  sales={chartSales}
                />
                {gradeArbitrage && (
                  <GradeArbitrageCharts a={gradeArbitrage} peers={gradePeers.peers} title={`${seriesLabel} #${comic.issue_number}`} />
                )}

                {/* Full Rule #1 Option Chain (Monthlies, Quarterlies & 1Y/2Y January LEAPS) */}
                {comicOptionChain && (
                  <OptionChainTable
                    chain={comicOptionChain}
                    title={`${seriesLabel} #${comic.issue_number} (${comicOptionChain.underlyingRoot}) — Monthlies, Quarterlies & LEAPS`}
                  />
                )}

                {/* Triple Masonry Tri-Glyph: BUY, SELL, and WATCHLIST Execution Engine */}
                <TierGate min="pro" feature="Trading Desk: Positions, Watchlist & Deal Radar">
                <TradingTriGlyph
                  variantId={comic.id}
                  variant={fullVariant}
                  keyPrices={keyPrices}
                  gradeLattice={gradeLattice}
                  quote={quote}
                  eraColors={eraColors}
                  newsPressure={newsPressure}
                  equityGuidance={canonicalUnderwriting.equityGuidance}
                />
                </TierGate>

                {/* Verified Secondary-Market Comps & Live Auction Ledger (Anchoring the Entire Simulation in Real-World Pricing) */}
                <div className="w-full">
                  <AuctionHistoryCard
                    signal={comicSignal}
                    recentSales={formattedSales}
                    athSale={athSale}
                    eraColors={eraColors}
                    gradeLattice={gradeLattice}
                    currentGrade={resolvedAnchorGrade || "9.8"}
                    comicTitle={`${seriesLabel} #${comic.issue_number}`}
                    seriesName={seriesLabel}
                    issueNumber={String(comic.issue_number)}
                    publicationYear={comic.publication_year ? Number(comic.publication_year) : null}
                    publisherName={authoritativePublisher}
                    eraName={realEra ? String(realEra).charAt(0).toUpperCase() + String(realEra).slice(1) + " Age" : ((comic as any).origin_era || (comic as any).era || null)}
                    variantDescription={comicVariantDesc}
                    comicId={comic.id}
                    totalCensusCount={fullCensusSummary.totalGraded || null}
                    totalCensus98Count={fullCensusSummary.census98Count || null}
                    highGrade96PlusCount={fullCensusSummary.highGradeCount || null}
                    censusHistogram={fullCensusSummary.histogram || null}
                    printRunTotal={fullCensusSummary.printRunTotal || null}
                    totalRawFloat={fullCensusSummary.rawCopiesEstimated || null}
                    roc30d={marketMathData.momentum?.roc30d ?? null}
                    roc90d={marketMathData.momentum?.roc90d ?? null}
                    maxDrawdownPct={temporalMemoryData.lifetimeStats?.maxDrawdownPct ?? null}
                    writers={gcdStoryDossier?.writers?.length ? gcdStoryDossier.writers : cleanGcdWriter ? [cleanGcdWriter] : []}
                    artists={gcdStoryDossier?.pencilers?.length ? gcdStoryDossier.pencilers : cleanGcdPenciler ? [cleanGcdPenciler] : []}
                    coverArtists={(comic as any).cover_artist ? [String((comic as any).cover_artist)] : (gcdRelational?.allCoverArtists || [])}
                    leadCharacters={newsCharacters}
                    firstAppearances={
                      Array.isArray((comic as any).fandom_first_appearances)
                        ? (comic as any).fandom_first_appearances
                        : debut?.characters?.length
                        ? debut.characters
                        : []
                    }
                    storyTitle={gcdStoryDossier?.leadStoryTitle || null}
                    synopsis={gcdStoryDossier?.leadSynopsis || (comic as any).fandom_synopsis || enrichedGcdData.synopsis || null}
                    thesisOverride={gradeThesis}
                  />
                </div>
              </div>
            ),

            fundamentals: (
              <div className="space-y-8">
                {/* Section Header */}
                <div className="flex flex-col gap-1 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="w-2 h-4 rounded-sm bg-purple-400" />
                    <h2 className="text-lg sm:text-xl font-semibold tracking-wide uppercase text-white font-sans" style={{ letterSpacing: '0.08em' }}>
                      Fundamental Analysis &amp; Valuation Engine
                    </h2>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300">
                      EQUILIBRIUM &amp; RISK
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans pl-4.5" style={{ letterSpacing: '0.02em' }}>
                    Autonomous institutional strategies, financial equilibrium, scarcity modeling, and algorithmic risk profiling.
                  </p>
                </div>

                {/* Sovereign Institutional Strategy Dossier */}
                <TierGate min="institutional" feature="Institutional Strategy Dossier">
                <InstitutionalStrategyDossier
                  gradeArbitrage={gradeArbitrage}
                  signal={comicSignal}
                  engineOutput={sovereignEngineOutput}
                  accentColor={eraColors.border}
                  rawPrice={rawPrice != null ? Number(rawPrice) : rawLattice["RAW"] != null ? Number(rawLattice["RAW"]) : null}
                  comicTitle={`${comic.series} #${comic.issue_number}`}
                  printRunTotal={fullCensusSummary.printRunTotal || null}
                  rawCopiesEstimated={fullCensusSummary.rawCopiesEstimated || null}
                  totalCensusSlabs={fullCensusSummary.totalGraded || null}
                  census98Count={fullCensusSummary.census98Count ?? null}
                  censusPopByGrade={censusPopMap}
                  scarcityTier={scarcityKey}
                  sovereignGrade={sovGrade as CanonicalGrade}
                  apexCensusCount={
                    fullCensusSummary.histogram?.length
                      ? fullCensusSummary.histogram
                          .filter((h) => parseFloat(h.grade) >= parseFloat(sovGrade) - 0.001)
                          .reduce((sum, h) => sum + (Number(h.count) || 0), 0)
                      : highGradeCount
                  }
                  pubYear={comic.publication_year ? Number(comic.publication_year) : null}
                />
                </TierGate>

                {/* Temporal Memory & Fault Wheels Pinwheel */}
                <TemporalMemoryPanel
                  mem={temporalMemoryData}
                  eraColors={eraColors}
                  gradeLattice={gradeLattice}
                  priceHistory={priceHistory}
                  censusHistogram={fullCensusSummary.histogram}
                  marketStats={{
                    avgPrice: anchorPrice ?? sovPrice ?? null,
                    totalSold: completedSalesCountT12m > 0 ? completedSalesCountT12m : null,
                    totalLifetimeComps: salesObservations.length > 0 ? salesObservations.length : null,
                    maxSoldPrice: athSale?.priceUsd ?? null,
                    survivingFloat: fullCensusSummary.rawCopiesEstimated ?? null,
                    cgcCensusTotal: totalGradedCount > 0 ? totalGradedCount : (censusSummary.totalGraded || null),
                    activeFloat: completedSalesCountT12m > 0 ? completedSalesCountT12m : null,
                    circulatingVelocityPct: completedSalesCountT12m > 0 && fullCensusSummary.rawCopiesEstimated
                      ? Number(((completedSalesCountT12m / fullCensusSummary.rawCopiesEstimated) * 100).toFixed(2))
                      : null,
                    anchorGrade: resolvedAnchorGrade || "9.8",
                    sovereignGrade: sovGrade,
                    sovereignPrice: sovPrice ?? null,
                    isApexUnicorn: isApex98Unicorn,
                  }}
                />

                {/* Consolidated Valuation Desks & Intelligence Masonry Hub */}
                <TierGate min="institutional" feature="Valuation Desks: Slab Arbitrage & Replacement Economics">
                <FundamentalValuationHub
                  fullVariant={fullVariant}
                  keyPrices={keyPrices}
                  fullCensusSummary={fullCensusSummary as any}
                  seriesObj={seriesObj as any}
                  priceHistory={priceHistory}
                  eraColors={eraColors}
                  marketMathData={marketMathData}
                  seriesLabel={seriesLabel}
                  comic={comic}
                  gradeLattice={gradeLattice}
                  rawPrice={rawPrice != null ? Number(rawPrice) : rawLattice["RAW"] != null ? Number(rawLattice["RAW"]) : null}
                  rawLattice={rawLattice}
                  consensusFmv={effectiveConsensusFmv > 0 ? effectiveConsensusFmv : consensusFmv}
                  effectivePrice={effectivePrice}
                  authoritativePublisher={authoritativePublisher}
                  perspectiveData={perspectiveData}
                  snapshotLatest={snapshotLatest}
                  latestSale={latestSale}
                  salesObservationsCount={salesObservations.length}
                  totalGradedCount={totalGradedCount}
                  censusAtOrAbove90={censusAtOrAbove90}
                  censusSnapshotDate={censusSnapshotDate}
                  censusPopByGrade={censusPopMap}
                  signal={comicSignal}
                />
                </TierGate>

                {/* Live 9-Era Physical Supply, 115-Slot CGC Census & EV Tear Sheet */}
                <div id="supply-tear-sheet" className="scroll-mt-20">
                  <SupplyTearSheet
                    issueId={String(comic.id)}
                    series={displaySeries(comic.series, comic.issue_number)}
                    issueNumber={displayIssue(comic.issue_number).replace(/^#/, "")}
                    publicationYear={comic.publication_year ?? null}
                  />
                </div>
              </div>
            ),

            canon: (
              <div className="space-y-8">
                {/* Section Header */}
                <div className="flex flex-col gap-1 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="w-2 h-4 rounded-sm bg-amber-400" />
                    <h2 className="text-lg sm:text-xl font-semibold tracking-wide uppercase text-white font-sans" style={{ letterSpacing: '0.08em' }}>
                      Canon, Lore &amp; Cultural Authority
                    </h2>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300">
                      CULTURAL LORE &amp; CREDITS
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans pl-4.5" style={{ letterSpacing: '0.02em' }}>
                    Bibliographic provenance, creator credits, historical significance, and multimedia documentation.
                  </p>
                </div>

                {/* Primary Narrative & Story Card */}
                <StorySummaryCard
                  series={comic.series}
                  issueNumber={String(comic.issue_number)}
                  year={comic.publication_year ?? null}
                  publisher={authoritativePublisher}
                  volume={railVolume}
                  ppId={String(comic.pp_source_id || comic.id || "").replace(/^pp-/i, "") || null}
                  gcdIssueId={comic.gcd_source_id ? Number(comic.gcd_source_id) : (gcdStoryDossier?.gcdIssueId ?? null)}
                  storyTitle={gcdStoryDossier?.leadStoryTitle || null}
                  accent={eraColors.border}
                  marketContext={{
                    hasFirstAppearances:
                      (Array.isArray((comic as any).fandom_first_appearances) &&
                        (comic as any).fandom_first_appearances.length > 0) ||
                      Boolean(debut?.characters?.length),
                    publicationYear: comic.publication_year ? Number(comic.publication_year) : null,
                    effectivePrice: effectivePrice > 0 ? effectivePrice : null,
                    rawPrice: rawPrice != null ? Number(rawPrice) : null,
                    totalGraded: fullCensusSummary.totalGraded || null,
                    census98Count: fullCensusSummary.census98Count ?? null,
                    keyStatus: fullVariant.keyStatus ?? null,
                    scarcityTier: scarcityKey ?? null,
                  }}
                  canonicalVariants={
                    gcdRelational?.variants
                      ? gcdRelational.variants.filter((v: any) => {
                          const vYear = v.publication_year ?? v.year ?? null;
                          const cYear = (comic as any).publication_year ?? null;
                          return !vYear || !cYear || Number(vYear) === Number(cYear);
                        })
                      : null
                  }
                  fandomData={{
                    synopsis: (comic as any).fandom_synopsis || null,
                    firstAppearances: (comic as any).fandom_first_appearances || null,
                    characters: (comic as any).fandom_characters || null,
                    credits: (comic as any).fandom_credits || null,
                  }}
                  authoritativeData={{
                    synopsis: gcdStoryDossier?.leadSynopsis || enrichedGcdData.synopsis || null,
                    characters: gcdStoryDossier?.leadCharacters || enrichedGcdData.characters || null,
                    credits: {
                      writer: gcdStoryDossier?.writers?.length ? gcdStoryDossier.writers : cleanGcdWriter ? [cleanGcdWriter] : [],
                      penciler: gcdStoryDossier?.pencilers?.length ? gcdStoryDossier.pencilers : cleanGcdPenciler ? [cleanGcdPenciler] : [],
                      inker: gcdStoryDossier?.inkers || [],
                      colorist: gcdStoryDossier?.colorists || [],
                      letterer: gcdStoryDossier?.letterers || [],
                      editor: gcdStoryDossier?.editors || [],
                    },
                    source: "Grand Comics Database",
                    sourceUrl: comic.gcd_source_id ? `https://www.comics.org/issue/${comic.gcd_source_id}/` : "https://www.comics.org/",
                    license: null,
                  }}
                />

                {/* Versus Matchup Arena removed from comic asset view per redundancy audit */}

                {/* Grand Comics Database Bibliographic Dossier */}
                <GcdBibliographicDossier
                  gcdData={enrichedGcdData as any}
                  publisher={authoritativePublisher}
                  series={comic.series}
                  issueNumber={comic.issue_number}
                />

                {/* Row 1: Multimedia & Creative Roster (2 Balanced Columns, Zero Empty Slots) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  <VideoPanel
                    workName={seriesLabel}
                    publisher={authoritativePublisher}
                    variantId={comic.id}
                    issueNumber={String(comic.issue_number)}
                    eraColors={eraColors}
                  />
                  <CreatorsPanel assetId={comic.id} eraColors={eraColors} initialCreators={heroCreators?.data} />
                </div>

                {/* Row 2: Publisher, Era Intelligence & Series Metadata (3 Balanced Columns, 100% Filled) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                  <PublisherProfileCard
                    publisher={authoritativePublisher}
                    era={realEra || "platinum"}
                    eraColors={eraColors}
                  />
                  <EraInsightCard
                    era={realEra || "platinum"}
                    publisher={authoritativePublisher}
                    eraColors={eraColors}
                  />
                  <SeriesInfoPanel series={seriesObj as any} variant={fullVariant} eraColors={eraColors} />
                </div>

                {/* Row 3: Full-Width Matched News Catalysts (Collapses cleanly when empty) */}
                <NewsPanel
                  workName={seriesLabel}
                  publisher={authoritativePublisher}
                  assetId={comic.id}
                  eraColors={eraColors}
                  initialCreatorNames={(heroCreators?.data || []).map((c) => c.name)}
                  leadCharacters={newsCharacters}
                />

                {/* Series Topology, Cover Map Filmstrip & Run Highlights */}
                {formattedSiblingIssues.length > 0 && (
                  <div className="space-y-6">
                    <SeriesRankPanel
                      seriesIssues={formattedSiblingIssues as any}
                      currentId={comic.id}
                      eraColors={eraColors}
                      seriesName={comic.series}
                      currentEra={realEra || "bronze"}
                    />
                    <RunHighlightsPanel
                      workName={comic.series}
                      seriesIssues={formattedSiblingIssues as any}
                      otherPrintings={[]}
                      currentId={comic.id}
                      currentIssueNumber={String(comic.issue_number)}
                      eraColors={eraColors}
                    />
                  </div>
                )}
              </div>
            ),

            provenance: (
              <div className="space-y-8">
                {/* Section Header */}
                <div className="flex flex-col gap-1 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="w-2 h-4 rounded-sm bg-emerald-400" />
                    <h2 className="text-lg sm:text-xl font-semibold tracking-wide uppercase text-white font-sans" style={{ letterSpacing: '0.08em' }}>
                      Audit Trail &amp; Verified Provenance
                    </h2>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                      CRYPTOGRAPHIC AUDIT
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans pl-4.5" style={{ letterSpacing: '0.02em' }}>
                    Inspectable mathematical proof, blockchain/ledger provenance, data integrity validation, and asset taxonomy.
                  </p>
                </div>

                {/* Purchaser Due Diligence & GCD Bibliographic Canon (Full-Width 2-Column Internal Masonry) */}
                <InvestopediaDueDiligence
                  fmvPrice={effectivePrice}
                  series={comic.series}
                  issueNumber={String(comic.issue_number)}
                  publicationYear={comic.publication_year ?? null}
                  keyStatus={fullVariant.keyStatus ?? undefined}
                  storyTitle={(comic as any).fandom_synopsis ? `${seriesLabel} #${comic.issue_number}${comic.publication_year ? ` (${comic.publication_year})` : ""}` : (gcdStoryDossier?.leadStoryTitle || (isSsb01Series ? "Black: One of Five" : comic.title || seriesLabel))}
                  synopsis={(comic as any).fandom_synopsis || gcdStoryDossier?.leadSynopsis || undefined}
                  characters={Array.isArray((comic as any).fandom_characters) ? (comic as any).fandom_characters.slice(0, 10).join(", ") : undefined}
                  writer={cleanGcdWriter}
                  penciler={cleanGcdPenciler}
                  inker={cleanGcdInker}
                  colorist={cleanGcdColorist}
                  letterer={cleanGcdLetterer}
                  editor={cleanGcdEditor}
                  genre={(comic as any).genre || undefined}
                  wholesaleHaircutPct={
                    sovereignEngineOutput.gradeMatrix[(sovGrade || "9.8") as CanonicalGrade]?.valuationDecomposition?.liquidityDiscountPct ?? null
                  }
                />

                {/* Atomic Variants Matrix */}
                <AtomicVariantsAndInternationalMatrix
                  relationalData={gcdRelational}
                  currentComicId={comic.id}
                  series={comic.series}
                  issueNumber={comic.issue_number}
                  baseFmv={effectivePrice}
                />

                {/* Comps Provenance & Entity Isolation Audit Ledger */}
                <SalesProvenanceAuditCard
                  audit={soldListingsAudit}
                  accentColor={eraColors.border}
                  series={comic.series}
                  issueNumber={String(comic.issue_number)}
                  variantName={(comic as any).variant}
                />

                {/* Inspectable Provenance Panel & Ledger */}
                <TierGate min="institutional" feature="Inspectable Provenance & Evidence Registry">
                <InspectableProvenancePanel
                  claims={provenanceClaims}
                  accentColor={eraColors.border}
                  symbol={tickerSymbol}
                  marketValue={`$${effectivePrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
                />
                </TierGate>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-7 flex flex-col">
                    <TierGate min="institutional" feature="ATH Certificate Provenance Ledger">
                      <ProvenanceLedger items={provenanceItems} accentColor={eraColors.border} />
                    </TierGate>
                  </div>
                  <div className="lg:col-span-5 flex flex-col">
                    <DataFreshnessCard
                      completeness={completenessData as any}
                      variant={fullVariant}
                      eraColors={eraColors}
                    />
                  </div>
                </div>
              </div>
            ),
          }}
        </DetailTabs>
      </div>
    </div>
    </SubscriberTierProvider>
  );
}
