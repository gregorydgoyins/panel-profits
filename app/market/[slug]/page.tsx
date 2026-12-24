import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicReadOnlyClient } from "@/lib/supabase/admin";
import { BookOpen, Layers, TrendingUp } from "lucide-react";
import { FourVolumeLibraryCta } from "@/components/book/FourVolumeLibraryCta";

export const revalidate = 3600;

interface HubConfig {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  methodologyNote: string;
  editorialGuide: {
    heading: string;
    paragraphs: string[];
    keyTakeaways: string[];
  };
  rpc:
    | "screen_cross_era_index"
    | "screen_edition_mispricings"
    | "screen_grading_arbitrage"
    | "screen_condition_sleepers";
  rpcArgs: Record<string, unknown>;
}

const HUBS: Record<string, HubConfig> = {
  "copper-age-keys": {
    slug: "copper-age-keys",
    title: "Copper Age Keys (1984–1991) — Scarcity & Grading ROI Index",
    subtitle: "Copper Age 1984–1991 Print Runs, Direct vs. Newsstand Attrition & 9.8 Pools",
    description:
      "Quantitative ranking of Copper Age (1984–1991) key comic issues by physical surviving supply, 14.0% era 9.8 yield prior, and verified CGC 9.8 market valuation.",
    methodologyNote:
      "Copper Age issues carry a 22% wholesale newsstand return rate (0% for Direct Market editions) and 13% post-sale physical attrition, yielding a 67.86% net survival rate for newsstand copies and 87.00% for Direct editions.",
    editorialGuide: {
      heading: "Copper Age Market Structure: The Newsstand Inflection & Black-Cover Trap",
      paragraphs: [
        "Between 1984 and 1991, the comic industry underwent a profound commercial shift. Direct Market comic shops became the dominant retail channel, meaning the majority of print runs were sold non-returnable to older collectors who bagged and boarded issues immediately upon purchase. As a result, overall Copper Age survival jumped sharply compared to the Silver and Bronze Ages.",
        "Yet that headline abundance hides two major pockets of real scarcity. First, newsstand editions—especially 1984–1986 Canadian Price Variants and Mark Jewelers inserts—still suffered distributor returns and rough spinner-rack handling. Second, dark-ink Copper covers like Amazing Spider-Man #252 and #300 show spine ticks easily, keeping true 9.8 yields much tighter than raw survival alone suggests.",
      ],
      keyTakeaways: [
        "Always check whether a Copper key is Direct Market or Newsstand/CPV before comparing 9.8 prices.",
        "High raw survival means clean raw copies still surface in dealer boxes, making grading-yield discipline critical.",
        "Watch empirical 9.8 pass rates on full-bleed black covers before paying top dollar for ungraded copies.",
      ],
    },
    rpc: "screen_cross_era_index",
    rpcArgs: { p_era: "Copper", p_limit: 50 },
  },
  "silver-age-keys": {
    slug: "silver-age-keys",
    title: "Silver Age Keys (1956–1969) — Print Runs & Surviving Pools",
    subtitle: "Silver Age 1956–1969 Physical Survival & High-Grade Scarcity",
    description:
      "Live survival and census index for Silver Age (1956–1969) comic books modeling 44% wholesale returns, 80% post-sale attrition (11.20% net survival), and 115-slot CGC populations.",
    methodologyNote:
      "Silver Age newsstand comics suffered heavy distributor stripping (44%) and decades of household attrition (80%), leaving an estimated 11.20% surviving physical float and a 0.35% CGC 9.8 yield prior.",
    editorialGuide: {
      heading: "Silver Age Market Structure: 12-Cent Newsstands & High-Grade Convexity",
      paragraphs: [
        "Every Silver Age comic published between 1956 and 1969 entered the world through returnable newsstand distribution. Over 40% of many runs were stripped and pulped before they ever left the month, and the surviving 10-cent and 12-cent issues were read by children, stuffed into pockets, and stored in unconditioned attics for decades.",
        "Combined with messy 1960s web-press printing—miscut edges, off-center staples, and ink rubs—fewer than four out of a thousand surviving Silver Age copies grade CGC 9.8. That extreme high-grade bottleneck is why Silver Age price ladders steepen violently between 9.2, 9.4, 9.6, and 9.8.",
      ],
      keyTakeaways: [
        "Only ~11.2% of Silver Age print runs survived in any condition, and 9.8s are statistically minuscule.",
        "Mid-to-high grades (7.5 to 9.2) often provide deep historical exposure without 9.8 convexity risk.",
        "Verify restoration status carefully by separating Universal Blue labels from Restored/Conserved slabs.",
      ],
    },
    rpc: "screen_cross_era_index",
    rpcArgs: { p_era: "Silver", p_limit: 50 },
  },
  "bronze-age-keys": {
    slug: "bronze-age-keys",
    title: "Bronze Age Keys (1970–1983) — Survival & 9.8 Yield Index",
    subtitle: "Bronze Age 1970–1983 Newsstand vs. Early Direct Market Supply",
    description:
      "Institutional Bronze Age (1970–1983) scarcity rankings combining 48% newsstand return rates, 55% post-sale attrition, and empirical CGC 9.8 pass rates.",
    methodologyNote:
      "Spanning the 1973 emergence of the non-returnable Direct Market, Bronze Age issues exhibit a sharp divergence between newsstand survival (23.40%) and Direct Market survival (45.00%).",
    editorialGuide: {
      heading: "Bronze Age Market Structure: The 1973 Direct Market Inflection",
      paragraphs: [
        "The Bronze Age (1970–1983) bridges classic newsprint scarcity and modern collector preservation. Early Bronze keys (1970–1972) were still 100% newsstand-distributed, enduring 48% distributor stripping and heavy childhood wear.",
        "Starting in 1973, Phil Seuling's non-returnable Direct Market eliminated wholesale cover-stripping for comic-shop orders—nearly doubling physical survival from 23.4% on newsstands to 45% in Direct shops. Meanwhile, 1970s newsprint paper quality and dark bronze covers keep empirical 9.8 yields modest (~2.5% baseline).",
      ],
      keyTakeaways: [
        "Post-1972 Bronze issues carry two distinct survival curves: ~23.4% Newsstand vs. ~45.0% Direct.",
        "Bronze Age 9.4 and 9.6 slabs frequently represent the sweet spot of liquidity and vintage scarcity.",
        "Check for missing Marvel Value Stamps on 1974–1976 Bronze keys, which trigger Qualified green labels.",
      ],
    },
    rpc: "screen_cross_era_index",
    rpcArgs: { p_era: "Bronze", p_limit: 50 },
  },
  "canadian-price-variants": {
    slug: "canadian-price-variants",
    title: "Canadian Price Variants & Newsstand Edition Multipliers",
    subtitle: "Undervalued CPVs, Mark Jewelers & Newsstand Supply Multiples vs. Direct Editions",
    description:
      "Live edition mispricing screener contrasting scarce Newsstand, Canadian Price Variant (4.9% channel share), and Mark Jewelers (1.5% share) pools against Direct Edition prices.",
    methodologyNote:
      "Canadian Price Variants represent ~4.9% of parent North American print runs and Mark Jewelers inserts ~1.5%. This index highlights editions where market price premiums lag physical supply scarcity.",
    editorialGuide: {
      heading: "Micro-Channel Economics: Why CPVs, Mark Jewelers & Newsstands Outperform",
      paragraphs: [
        "Between October 1982 and August 1986, Canadian newsstands carried higher cover prices across roughly 4.9% of major Marvel and DC print runs. Military-base exchanges carried Mark Jewelers ad inserts in roughly 1.5% of runs, and Whitman multi-packs accounted for ~2.5%.",
        "Because these micro-channels were distributed outside collector shops and subjected to returnable newsstand attrition, their surviving 9.8 pools are often 15× to 40× smaller than Direct Market copies. Whenever secondary-market buyers price them at only a 1.2× or 1.5× premium over Direct, structural mispricings emerge.",
      ],
      keyTakeaways: [
        "Look for issues where the physical scarcity multiple far exceeds the 9.8 price multiple.",
        "Always verify authentic CPV cover-price boxes and intact Mark Jewelers centerfold inserts.",
        "Late-era (post-2001) newsstands represent ~2% of print runs and are often rarer than 1:50 variants.",
      ],
    },
    rpc: "screen_edition_mispricings",
    rpcArgs: { p_era: null, p_limit: 50 },
  },
  "raw-grading-arbitrage": {
    slug: "raw-grading-arbitrage",
    title: "Raw-to-CGC 9.8 Grading Arbitrage Index",
    subtitle: "Top Verified Raw-to-Slab Spreads & Expected Grading ROI",
    description:
      "Live grading arbitrage leaderboard ranking comic issues by net 9.8-to-raw dollar spread, verified sales counts, and empirical CGC 9.8 grade yield.",
    methodologyNote:
      "Net grading spread subtracts both the average verified raw acquisition cost and a baseline $45 grading fee from the verified CGC 9.8 market benchmark.",
    editorialGuide: {
      heading: "Grading Arbitrage Discipline: Avoiding the Naive Subtraction Trap",
      paragraphs: [
        "Raw-to-slab arbitrage looks effortless on paper: buy an ungraded book, pay $45 for grading, and sell a 9.8. In practice, naive subtraction fails whenever a book's empirical 9.8 pass rate is low or its raw average already prices in Near-Mint expectations.",
        "This hub ranks live issues where verified completed sales show wide raw-to-9.8 spreads alongside measurable empirical grade yields. Before bidding on any raw copy, open its Supply Tear Sheet and run the EV Simulator to test your realistic 9.6/9.4 downside.",
      ],
      keyTakeaways: [
        "Always pair gross raw-to-9.8 spread with the issue's empirical 9.8 grade yield percentage.",
        "Apply a disciplined walk-away ceiling (50% of verified 9.8 price minus $45) for uninspected bins.",
        "Factor grading turnaround time and shipping/insurance into net capital-at-risk.",
      ],
    },
    rpc: "screen_grading_arbitrage",
    rpcArgs: { p_era: null, p_limit: 50 },
  },
  "low-yield-modern-sleepers": {
    slug: "low-yield-modern-sleepers",
    title: "Low-Yield Modern Sleepers (< 35% CGC 9.8 Yield)",
    subtitle: "Condition-Sensitive Modern Keys (1992–2001) with Tight 9.8 Pass Rates",
    description:
      "Condition-sensitive Modern Age keys where fewer than 35% of CGC-submitted copies achieve 9.8 due to black covers, foil/die-cut stock, or binding defects.",
    methodologyNote:
      "Despite high Modern Age print runs, production defects and fragile cover stocks compress empirical CGC 9.8 yields below 35%, creating steep high-grade premiums.",
    editorialGuide: {
      heading: "Modern Condition Sleepers: Scarcity Hidden Inside High-Print Eras",
      paragraphs: [
        "Collectors often dismiss 1990s and 2000s comics as hopelessly overprinted. While overall physical survival exceeds 84% to 93%, manufacturing physics creates dramatic exceptions: full-bleed matte black covers, square-bound spines, foil/die-cut treatments, and soft newsprint interiors.",
        "When fewer than 35% of CGC-graded copies achieve 9.8, gem-mint supply stays tight even when raw copies are common—rewarding careful graders who inspect spines and corners under raking light.",
      ],
      keyTakeaways: [
        "Sub-35% 9.8 yield signals real manufacturing difficulty rather than low submission volume.",
        "Verify at least 20 Universal slabs are on the census before trusting an empirical yield figure.",
        "Inspect 9.6-to-9.8 price step-ups on the Supply Tear Sheet to gauge condition sensitivity.",
      ],
    },
    rpc: "screen_condition_sleepers",
    rpcArgs: { p_era: "Modern", p_max_98_yield_pct: 35, p_limit: 50 },
  },
};

export async function generateStaticParams() {
  return Object.keys(HUBS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hub = HUBS[slug];
  if (!hub) return { title: "Market Hub | ComicBookStockExchange.com" };

  return {
    title: `${hub.title} | ComicBookStockExchange.com`,
    description: hub.description,
    alternates: {
      canonical: `https://comicbookstockexchange.com/market/${hub.slug}`,
    },
  };
}

interface GenericHubRow {
  issue_id?: string;
  variant_issue_id?: string;
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  edition_scope?: string;
  variant_edition_scope?: string;
  cover_url?: string | null;
  avg_cgc_98_price?: number | null;
  variant_avg_98_price?: number | null;
  avg_raw_price?: number | null;
  cgc_98_grade_yield_pct?: number | null;
  scarcity_value_score?: number | null;
  net_98_grading_spread_usd?: number | null;
  mispricing_opportunity_score?: number | null;
  supply_scarcity_multiple?: number | null;
}

function fmtUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export default async function MarketHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hub = HUBS[slug];
  if (!hub) notFound();

  const supabase = createPublicReadOnlyClient();
  const { data } = await supabase.rpc(hub.rpc, hub.rpcArgs);
  const rows = (data as GenericHubRow[]) || [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: hub.title,
    description: hub.description,
    url: `https://comicbookstockexchange.com/market/${hub.slug}`,
    creator: {
      "@type": "Organization",
      name: "ComicBookStockExchange.com",
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: rows.length,
      itemListElement: rows.slice(0, 20).map((r, idx) => {
        const id = r.issue_id || r.variant_issue_id || "";
        return {
          "@type": "ListItem",
          position: idx + 1,
          name: `${r.series} #${r.issue_number} (${r.publication_year})`,
          url: `https://comicbookstockexchange.com/comics/${id}`,
        };
      }),
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="border-b border-slate-800 pb-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
          <Layers className="h-4 w-4" />
          <span>Quantitative Market Hub</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
          {hub.title}
        </h1>
        <p className="text-sm text-slate-300 max-w-3xl">{hub.subtitle}</p>
        <div className="rounded-xl border border-slate-800 bg-[#0D1017] p-4 text-xs text-slate-300 leading-relaxed max-w-4xl">
          <span className="font-semibold text-cyan-300 uppercase tracking-wider mr-2">
            Methodology:
          </span>
          {hub.methodologyNote}
        </div>
      </div>

      {/* Editorial Intelligence Guide */}
      <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">{hub.editorialGuide.heading}</h2>
        <div className="space-y-3 text-sm leading-relaxed text-slate-300">
          {hub.editorialGuide.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        <div className="border-t border-slate-800 pt-3">
          <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 mb-2">
            Key Collector &amp; Trader Takeaways
          </p>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
            {hub.editorialGuide.keyTakeaways.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
          <div className="mt-3 pt-2 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <span>
              Round-trip auction friction (20% buyer premiums + bid-ask spreads), 9-era history, and autonomous clearinghouse mechanics are covered in full across{" "}
              <Link href="/book" className="text-amber-300 hover:underline">
                Panel Profits Books I–IV ↗
              </Link>
            </span>
          </div>
        </div>
      </section>

      {/* Hub Navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {Object.values(HUBS).map((h) => (
          <Link
            key={h.slug}
            href={`/market/${h.slug}`}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              h.slug === hub.slug
                ? "border-cyan-500/60 bg-cyan-950/40 text-cyan-200"
                : "border-slate-800 bg-[#0D1017] text-slate-400 hover:text-white"
            }`}
          >
            {h.slug.replace(/-/g, " ").toUpperCase()}
          </Link>
        ))}
      </div>

      {/* Ranked Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0B0E14]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-800 bg-[#111622] text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Issue</th>
              <th className="px-4 py-3">Era</th>
              <th className="px-4 py-3">Scope</th>
              <th className="px-4 py-3 text-right">Avg 9.8 Price</th>
              <th className="px-4 py-3 text-right">Key Signal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {rows.map((r, idx) => {
              const id = r.issue_id || r.variant_issue_id || "";
              const scope = r.edition_scope || r.variant_edition_scope || "DIRECT";
              const price98 = r.avg_cgc_98_price ?? r.variant_avg_98_price;
              const signal =
                r.net_98_grading_spread_usd !== undefined &&
                r.net_98_grading_spread_usd !== null
                  ? `Spread: ${fmtUsd(r.net_98_grading_spread_usd)}`
                  : r.supply_scarcity_multiple !== undefined &&
                      r.supply_scarcity_multiple !== null
                    ? `${r.supply_scarcity_multiple.toFixed(1)}x Scarcer`
                    : r.scarcity_value_score !== undefined &&
                        r.scarcity_value_score !== null
                      ? `Score: ${r.scarcity_value_score.toLocaleString("en-US", { maximumFractionDigits: 1 })}`
                      : r.cgc_98_grade_yield_pct !== undefined &&
                          r.cgc_98_grade_yield_pct !== null
                        ? `9.8 Yield: ${r.cgc_98_grade_yield_pct.toFixed(1)}%`
                        : "—";

              return (
                <tr key={`${id}-${idx}`} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-3 font-mono text-slate-500">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/comics/${id}`}
                      className="flex items-center gap-3 group"
                    >
                      {r.cover_url ? (
                        <img
                          src={r.cover_url}
                          alt={`${r.series} #${r.issue_number}`}
                          className="h-10 w-7 rounded border border-slate-700 object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-10 w-7 shrink-0 items-center justify-center rounded border border-slate-800 bg-[#121622]">
                          <BookOpen className="h-3.5 w-3.5 text-slate-600" />
                        </div>
                      )}
                      <span className="font-semibold text-white group-hover:text-cyan-300">
                        {r.series} #{r.issue_number}{" "}
                        <span className="text-slate-400 font-normal">
                          ({r.publication_year})
                        </span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{r.era_name}</td>
                  <td className="px-4 py-3 font-mono text-cyan-300">{scope}</td>
                  <td className="px-4 py-3 text-right font-mono text-slate-200">
                    {fmtUsd(price98)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-emerald-400">
                    <span className="inline-flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      {signal}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Master the Full System: The 4-Volume Panel Profits Library */}
      <FourVolumeLibraryCta />
    </div>
  );
}
