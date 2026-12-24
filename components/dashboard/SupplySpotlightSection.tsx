import Link from "next/link";
import { ArrowRight, Flame, Layers, Radar, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export interface SpotlightGradingItem {
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number | null;
  era_name: string | null;
  edition_scope: string;
  cover_url: string | null;
  cgc_98_grade_yield_pct: number | null;
  edition_theoretical_98_pool: number | null;
  net_98_grading_spread_usd: number | null;
  net_roi_pct: number | null;
}

export interface SpotlightEditionItem {
  variant_issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number | null;
  era_name: string | null;
  variant_edition_scope: string;
  cover_url: string | null;
  cgc_98_grade_yield_pct: number | null;
  variant_theoretical_98_pool: number | null;
  variant_avg_98_price: number | null;
  direct_avg_98_price: number | null;
  supply_scarcity_multiple: number | null;
}

interface SupplySpotlightSectionProps {
  gradingItems: SpotlightGradingItem[];
  editionItems: SpotlightEditionItem[];
}

function editionBadgeClass(scope: string): string {
  switch (scope) {
    case "NEWSSTAND":
      return "border-amber-500/40 bg-amber-950/50 text-amber-300";
    case "CANADIAN_PRICE_VARIANT":
      return "border-rose-500/40 bg-rose-950/50 text-rose-300";
    case "MARK_JEWELERS":
      return "border-purple-500/40 bg-purple-950/50 text-purple-300";
    default:
      return "border-cyan-500/40 bg-cyan-950/50 text-cyan-300";
  }
}

export function SupplySpotlightSection({
  gradingItems,
  editionItems,
}: SupplySpotlightSectionProps) {
  if (gradingItems.length === 0 && editionItems.length === 0) {
    return null;
  }

  return (
    <section className="rounded-xl border border-emerald-500/30 bg-[#0B0D14] p-5 sm:p-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-semibold uppercase tracking-wide text-slate-100">
              Live Supply &amp; Grading Arbitrage Spotlight
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Real-time 9.8 grading spreads, edition scarcity multiples, and theoretical surviving pools from the v5 supply engine.
          </p>
        </div>
        <Link
          href="/screeners"
          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-950/40 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-950/70 transition-colors self-start sm:self-auto"
        >
          Open Full Screeners <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Grading Arbitrage */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Grading Arbitrage Leaders
            </h3>
            <Link href="/screeners" className="text-[11px] text-slate-400 hover:text-cyan-300">
              View all →
            </Link>
          </div>
          <div className="space-y-2.5">
            {gradingItems.map((item) => (
              <Link
                key={`ga-${item.issue_id}`}
                href={`/comics/${item.issue_id}`}
                className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#0F121C] p-3 hover:border-emerald-500/50 transition-colors group"
              >
                <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-slate-900 border border-slate-800">
                  {item.cover_url ? (
                    <img
                      src={item.cover_url}
                      alt={`${item.series} #${item.issue_number}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[9px] text-slate-600 font-mono">
                      NO IMG
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="truncate text-sm font-medium text-slate-100 group-hover:text-emerald-300 transition-colors">
                      {item.series} #{item.issue_number}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({item.publication_year ?? "—"})
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[9px] font-mono uppercase ${editionBadgeClass(item.edition_scope)}`}
                    >
                      {item.edition_scope}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    <span>
                      9.8 Yield:{" "}
                      <strong className="text-slate-200">
                        {item.cgc_98_grade_yield_pct !== null
                          ? `${Number(item.cgc_98_grade_yield_pct).toFixed(1)}%`
                          : "—"}
                      </strong>
                    </span>
                    <span>
                      9.8 Pool:{" "}
                      <strong className="text-slate-200">
                        {item.edition_theoretical_98_pool !== null
                          ? item.edition_theoretical_98_pool.toLocaleString()
                          : "—"}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    Net 9.8 Spread
                  </div>
                  <div className="text-sm font-semibold text-emerald-300">
                    {item.net_98_grading_spread_usd !== null
                      ? formatCurrency(item.net_98_grading_spread_usd)
                      : "—"}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Edition Mispricings */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Edition Scarcity Mispricings
            </h3>
            <Link href="/screeners" className="text-[11px] text-slate-400 hover:text-cyan-300">
              Compare editions →
            </Link>
          </div>
          <div className="space-y-2.5">
            {editionItems.map((item) => (
              <Link
                key={`em-${item.variant_issue_id}`}
                href={`/comics/${item.variant_issue_id}`}
                className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#0F121C] p-3 hover:border-amber-500/50 transition-colors group"
              >
                <div className="h-14 w-10 shrink-0 overflow-hidden rounded bg-slate-900 border border-slate-800">
                  {item.cover_url ? (
                    <img
                      src={item.cover_url}
                      alt={`${item.series} #${item.issue_number}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[9px] text-slate-600 font-mono">
                      NO IMG
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="truncate text-sm font-medium text-slate-100 group-hover:text-amber-300 transition-colors">
                      {item.series} #{item.issue_number}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      ({item.publication_year ?? "—"})
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[9px] font-mono uppercase ${editionBadgeClass(item.variant_edition_scope)}`}
                    >
                      {item.variant_edition_scope}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    <span>
                      9.8 Yield:{" "}
                      <strong className="text-slate-200">
                        {item.cgc_98_grade_yield_pct !== null
                          ? `${Number(item.cgc_98_grade_yield_pct).toFixed(1)}%`
                          : "—"}
                      </strong>
                    </span>
                    <span>
                      9.8 Pool:{" "}
                      <strong className="text-slate-200">
                        {item.variant_theoretical_98_pool !== null
                          ? item.variant_theoretical_98_pool.toLocaleString()
                          : "—"}
                      </strong>
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">
                    Supply Multiple
                  </div>
                  <div className="text-sm font-semibold text-amber-300">
                    {item.supply_scarcity_multiple !== null
                      ? `${Number(item.supply_scarcity_multiple).toFixed(1)}x`
                      : "—"}
                  </div>
                  {item.variant_avg_98_price !== null && (
                    <div className="text-[10px] text-slate-400">
                      9.8 {formatCurrency(item.variant_avg_98_price)}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Quick-Launch Intelligence Cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-800/80 pt-5">
        <Link
          href="/screeners"
          className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0F121C] px-4 py-3 hover:border-cyan-500/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
            <div>
              <div className="text-xs font-semibold text-slate-100">Supply Screeners</div>
              <div className="text-[11px] text-slate-400">4-tab arbitrage &amp; blue-chip index</div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </Link>

        <Link
          href="/bin-radar"
          className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0F121C] px-4 py-3 hover:border-emerald-500/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Radar className="h-4 w-4 text-emerald-400" />
            <div>
              <div className="text-xs font-semibold text-slate-100">Show &amp; Bin Radar</div>
              <div className="text-[11px] text-slate-400">Mobile raw-hunt EV &amp; 9.8 lookup</div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </Link>

        <Link
          href="/portfolio-audit"
          className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#0F121C] px-4 py-3 hover:border-purple-500/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-purple-400" />
            <div>
              <div className="text-xs font-semibold text-slate-100">Portfolio Scarcity Audit</div>
              <div className="text-[11px] text-slate-400">Upload CSV to score collection</div>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </Link>
      </div>
    </section>
  );
}
