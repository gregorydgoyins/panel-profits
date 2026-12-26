import Link from "next/link";
import type { Metadata } from "next";
import { Activity, ArrowUpRight, BarChart3, Gauge, Radio, ShieldAlert, Layers, Compass } from "lucide-react";
import { getPanelTelemetry } from "@/lib/panel-profits/queries";
import { getPpcfCoverage } from "@/lib/ppcf/queries";
import { calculateMarketIndices } from "@/lib/market/indices";
import { getFeaturedComics, getComicsPricingCoverage } from "@/lib/comics/queries";
import { resolveBaselinePrice } from "@/lib/pricing/baseline";
import { formatComicEquityTicker } from "@/lib/equity/ticker-formatting";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "Comic Equities & Market Indices Terminal | Panel Profits",
  description:
    "Live comic market indices (CE70, PPIX 100, PPIX Composite), market telemetry, 6 collector hubs, and v5 supply intelligence.",
  alternates: { canonical: "/market" },
};

export default async function MarketPage() {
  const [{ state, recoveredIndices }, coverage, marketIndices, featuredComics, comicsPricingCoverage] = await Promise.all([
    getPanelTelemetry(),
    getPpcfCoverage(),
    calculateMarketIndices(),
    getFeaturedComics(14),
    getComicsPricingCoverage(),
  ]);

  const { totalCount: catalogTotal, pricedCount: catalogPriced } = comicsPricingCoverage;
  const catalogPricedPct =
    catalogTotal && catalogPriced != null && catalogTotal > 0 ? (catalogPriced / catalogTotal) * 100 : null;

  return (
    <main className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8 overflow-x-hidden">
      {/* Header Bar */}
      <header className="border-b border-slate-800 pb-5 sm:pb-6">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300">
          <Compass className="h-3.5 w-3.5" />
          Premiere Market & Equity Intelligence Terminal
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-100 sm:text-5xl">
          Comic Equities & Market Indices
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-400">
          Real-time market capitalizations, the recovered index benchmark family, and canonical asset float analytics derived strictly from verified observations.
        </p>
      </header>

      {/* Ticker Tape Bar */}
      <section className="mt-6 border border-slate-800/80 bg-[#070A10] p-3 rounded-lg overflow-hidden" aria-label="Equities Ticker Tape">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 px-2.5 py-1 rounded">
            Live Equities Rail
          </span>
          {featuredComics.length > 0 ? (
            <div className="flex items-center gap-3 shrink-0 font-mono">
              {featuredComics.map((comic) => {
                const pricing = resolveBaselinePrice(comic);
                const ticker = formatComicEquityTicker(comic.series, comic.issue_number || "1");
                return (
                  <Link
                    key={comic.id}
                    href={`/comics/${encodeURIComponent(comic.id)}`}
                    prefetch={false}
                    title={`${comic.series} #${comic.issue_number || "1"} — Click to inspect trading dossier`}
                    className="group flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800/90 px-3 py-1.5 border border-slate-800 hover:border-cyan-500/60 rounded transition-all cursor-pointer shadow-sm"
                  >
                    <span className="text-cyan-300 font-bold tracking-wider group-hover:text-cyan-200 transition-colors">
                      {ticker}
                    </span>
                    <span className="text-slate-200 font-medium">{pricing.formatted}</span>
                    <span className="text-[9px] uppercase tracking-wider text-slate-500 group-hover:text-slate-400">
                      #{comic.issue_number || "1"}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <span className="shrink-0 font-mono text-[11px] text-slate-500 px-2">
              No live tickers available — no priced equities meet listing criteria yet.
            </span>
          )}
        </div>
        <p className="mt-2 text-[10px] font-mono text-slate-500">
          {catalogTotal != null && catalogPriced != null ? (
            <>
              Tickers are drawn only from the priced subset of the catalog:{" "}
              {catalogPriced.toLocaleString()} of {catalogTotal.toLocaleString()} comics
              {catalogPricedPct != null ? ` (${catalogPricedPct.toFixed(1)}%)` : ""} carry verified
              pricing. The remaining catalog entries have no price observation yet and are not
              represented here.
            </>
          ) : (
            "Catalog pricing coverage is unavailable right now."
          )}
        </p>
      </section>

      {/* Core Indices Section (recovered index contracts, whichever are seeded) */}
      <section className="mt-8" aria-label="Core Market Indices">
        <div className="flex items-center gap-2 mb-4 text-xs font-mono uppercase tracking-[0.18em] text-emerald-400 font-semibold">
          <BarChart3 className="h-4 w-4 text-emerald-300" />
          Core Market Index Family
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {marketIndices.map((idx) => (
            <Link
              key={idx.indexCode}
              href={idx.indexCode === "CE70" || idx.indexCode === "PPIX100" ? `/equity/${idx.indexCode}` : "/equities"}
              className="border border-slate-800/80 bg-[#0B0F17] p-5 rounded-lg hover:border-emerald-500/50 transition-all shadow-md flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-950/40 px-2 py-0.5 border border-emerald-500/30 rounded">
                    {idx.indexCode} Benchmark
                  </span>
                  <span className="text-[9px] font-mono text-slate-500">{idx.methodologyVersion}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">{idx.displayName}</h3>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{idx.description}</p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-800/60 flex items-center justify-between font-mono tabular-nums">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block">Current Level</span>
                  <span className="text-xl font-bold text-slate-100">
                    {idx.currentValue != null ? idx.currentValue.toLocaleString(undefined, { minimumFractionDigits: 2 }) : "—"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase block">24h Change</span>
                  <span className={idx.percentChange != null && idx.percentChange >= 0 ? "text-emerald-400 text-sm font-semibold" : "text-rose-400 text-sm font-semibold"}>
                    {idx.percentChange != null ? `${idx.percentChange >= 0 ? "+" : ""}${idx.percentChange.toFixed(2)}%` : "—"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Collector Market Hubs & v5 Supply Desks */}
      <section className="mt-8 border border-emerald-500/30 bg-[#0B0F17] p-6 rounded-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider">
              Collector Market Hubs &amp; v5 Supply Desks
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Curated era scarcity indices, edition mispricings, and grading arbitrage hubs powered by 341,596 modeled issues.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-mono">
            <Link href="/equities" className="rounded border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-1 text-emerald-300 hover:bg-emerald-950/70">
              Equities Floor ↗
            </Link>
            <Link href="/screeners" className="rounded border border-cyan-500/40 bg-cyan-950/40 px-2.5 py-1 text-cyan-300 hover:bg-cyan-950/70">
              Screeners ↗
            </Link>
            <Link href="/bin-radar" className="rounded border border-amber-500/40 bg-amber-950/40 px-2.5 py-1 text-amber-300 hover:bg-amber-950/70">
              Bin Radar ↗
            </Link>
            <Link href="/methodology" className="rounded border border-purple-500/40 bg-purple-950/40 px-2.5 py-1 text-purple-300 hover:bg-purple-950/70">
              Methodology ↗
            </Link>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          {[
            { slug: "copper-age-keys", title: "Copper Age Keys (1984–1991)", desc: "Scarcity & grading ROI across peak Copper runs" },
            { slug: "silver-age-keys", title: "Silver Age Keys (1956–1969)", desc: "Surviving physical pools & 11.20% era survival" },
            { slug: "bronze-age-keys", title: "Bronze Age Keys (1970–1983)", desc: "Direct vs. Newsstand break & 9.8 yield leaders" },
            { slug: "canadian-price-variants", title: "Canadian Price Variants & Newsstands", desc: "4.9% CPV & Newsstand edition multipliers" },
            { slug: "raw-grading-arbitrage", title: "Raw-to-CGC 9.8 Grading Arbitrage", desc: "Top positive net spread & EV grading candidates" },
            { slug: "low-yield-modern-sleepers", title: "Condition-Sensitive Modern Sleepers", desc: "Keys with < 35% empirical 9.8 grade yield" },
          ].map((hub) => (
            <Link
              key={hub.slug}
              href={`/market/${hub.slug}`}
              className="rounded border border-slate-800 bg-[#070A10] p-3.5 hover:border-emerald-500/50 transition-colors"
            >
              <div className="font-semibold text-slate-100">{hub.title}</div>
              <div className="mt-1 text-[11px] text-slate-400">{hub.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Market Telemetry Overview */}
      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Market Telemetry">
        {([
          ["Market Tick", state?.tick ?? "Operational", Radio],
          ["Regime State", state?.regime ?? "Equities Consolidation", Activity],
          ["Stress Index", state?.stress_index == null ? "—" : Number(state.stress_index).toFixed(3), Gauge],
          ["Max Drawdown", state?.drawdown == null ? "—" : `${(Number(state.drawdown) * 100).toFixed(1)}%`, ShieldAlert],
        ] as const).map(([label, value, Icon]) => (
          <div key={label} className="border border-slate-800 bg-[#090D15] p-5 rounded-lg">
            <Icon className="h-5 w-5 text-cyan-300" />
            <p className="mt-5 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500">{label}</p>
            <p className="mt-1.5 text-xl font-bold text-slate-100">{String(value)}</p>
          </div>
        ))}
      </section>

      {/* Market Coverage Universe */}
      <section className="mt-8 border border-slate-800 bg-[#0B0F17] p-6 rounded-lg">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-blue-400 font-semibold">
              <Layers className="h-4 w-4 text-blue-300" />
              PPCF Asset & Identity Coverage Universe
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Verified identity and evidence boundaries across 3.2M+ Grand Comics Database catalog entries.
            </p>
          </div>
          <Link href="/wiki" className="text-xs font-mono uppercase tracking-[0.14em] text-blue-300 hover:text-blue-200">
            Open CBR Reference &rarr;
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-4 font-mono">
          {[
            ["PPCF Identities", coverage.identityCount],
            ["Priced Evidence", coverage.pricedCount],
            ["Story Wires Linked", coverage.storyLinkCount],
            ["Creator Credits", coverage.creatorCreditCount],
          ].map(([label, value]) => (
            <div key={String(label)} className="border border-slate-800 bg-[#070A10] p-3 sm:p-4 rounded">
              <p className="text-[10px] uppercase tracking-[0.14em] text-slate-500">{label}</p>
              <p className="mt-2 text-lg sm:text-2xl font-bold text-slate-100 tabular-nums">
                {value == null ? "Unavailable" : Number(value).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Historical Benchmarks & Analysis Link */}
      <section className="mt-8 border border-slate-800 bg-[#0B0F17] p-6 rounded-lg">
        <div className="flex items-center gap-3 border-b border-slate-800/80 pb-4">
          <ShieldAlert className="h-5 w-5 text-cyan-400" />
          <h2 className="text-lg font-semibold text-slate-100">Recovered Historical Benchmark Contracts</h2>
        </div>
        <div className="mt-4 divide-y divide-slate-800/80">
          {recoveredIndices.map((index) => (
            <div key={index.index_code} className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center">
              <div>
                <span className="text-sm font-semibold text-slate-200">{index.display_name}</span>
                <span className="ml-3 font-mono text-[10px] text-cyan-300 bg-[#0C1626] px-2 py-0.5 border border-cyan-500/40 rounded">
                  {index.index_code}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-400">
                {index.production_status} · {index.notes || "Contract Active"}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <Link href="/analysis" className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-cyan-300 hover:text-cyan-200">
            Open Benchmark & Telemetry Analysis <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </main>
  );
}
