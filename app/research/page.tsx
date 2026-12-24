import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Database, Layers, Search } from "lucide-react";
import { getMarketIntelligence } from "@/lib/dashboard/queries";
import { getFirms } from "@/lib/panel-profits/queries";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Research Terminal & Quantitative Archives | Panel Profits",
  description:
    "Institutional white papers, 9-era supply methodology, scholarly papers, news archives, and market intelligence.",
};

export default async function ResearchPage() {
  const adminDb = createAdminServerClient();
  const [assets, rawFirms, manifestRes, indexRes] = await Promise.all([
    getMarketIntelligence(30),
    getFirms(),
    adminDb
      .from("panel_profits_import_manifests_v5")
      .select("loaded_supply_rows, loaded_cgc_rows")
      .eq("status", "COMMITTED")
      .order("created_at_utc", { ascending: false })
      .limit(1)
      .maybeSingle(),
    adminDb.rpc("screen_cross_era_index", { p_era: null, p_limit: 4 }),
  ]);
  const firms = rawFirms.filter(Boolean);
  const supplyCount = manifestRes.data?.loaded_supply_rows
    ? Number(manifestRes.data.loaded_supply_rows).toLocaleString()
    : "341,596";
  const cgcSlotCount = manifestRes.data?.loaded_cgc_rows
    ? Number(manifestRes.data.loaded_cgc_rows).toLocaleString()
    : "12,783,975";
  const topScarcityIndex = Array.isArray(indexRes.data)
    ? (indexRes.data as Array<{
        issue_id: string;
        series: string;
        issue_number: string;
        publication_year: number;
        era_name: string;
        edition_theoretical_98_pool: number | null;
        avg_cgc_98_price: number | null;
      }>)
    : [];

  return (
    <div className="relative min-h-screen text-[#e0e6ed] font-sans antialiased selection:bg-sky-500 selection:text-black">
      {/* High-Resolution Quantitative Archives Full-Page Background */}
      <div 
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-35 transition-opacity duration-700"
        style={{
          backgroundImage: `url('/brand/cbse-research-archives-bg.jpg?v=20261124')`,
        }}
      />
      {/* Atmospheric vignette allowing rich backdrop visibility */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-gradient-to-b from-[#070b14]/75 via-[#070b14]/65 to-[#070b14]/90" />

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="border-b border-slate-800 pb-7">
        <p className="text-[10px] uppercase tracking-[0.28em] text-sky-300">Research terminal / Quantitative & Literature Hub</p>
        <h1 className="mt-3 text-4xl text-slate-100 font-bold">Investigate the Operating World</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Access institutional white papers, scholarly literature, active news archives, video broadcasts, catalog records, and firm identity systems.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/methodology"
            className="rounded border border-emerald-500/40 bg-emerald-950/40 px-3 py-1 text-xs font-mono text-emerald-300 hover:bg-emerald-950/70"
          >
            9-Era Supply Methodology ↗
          </Link>
          <Link
            href="/market/copper-age-keys"
            className="rounded border border-amber-500/40 bg-amber-950/40 px-3 py-1 text-xs font-mono text-amber-300 hover:bg-amber-950/70"
          >
            Copper Age Keys Hub ↗
          </Link>
          <Link
            href="/screeners"
            className="rounded border border-cyan-500/40 bg-cyan-950/40 px-3 py-1 text-xs font-mono text-cyan-300 hover:bg-cyan-950/70"
          >
            Supply Screeners ↗
          </Link>
          <Link
            href="/bin-radar"
            className="rounded border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-mono text-slate-200 hover:border-emerald-500/50"
          >
            Bin Radar ↗
          </Link>
          <Link
            href="/portfolio-audit"
            className="rounded border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-mono text-purple-300 hover:border-purple-500/50"
          >
            Portfolio Audit ↗
          </Link>
          <Link
            href="/book"
            className="rounded border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-mono text-amber-200 hover:border-amber-500/50"
          >
            4-Volume Book ↗
          </Link>
          <Link
            href="/podcasts"
            className="rounded border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-mono text-sky-300 hover:border-sky-500/50"
          >
            Podcasts ↗
          </Link>
        </div>
      </header>

      {/* Live v5 Supply & CGC Census Warehouse Telemetry */}
      <section className="mt-8 rounded-xl border border-emerald-500/30 bg-[#080C14] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-400" />
            <h2 className="text-xs font-mono uppercase tracking-[0.18em] text-emerald-300">
              Live v5 Supply &amp; CGC Census Warehouse
            </h2>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-mono tabular-nums">
            <span className="text-slate-300">
              Modeled Issues: <strong className="text-emerald-300">{supplyCount}</strong>
            </span>
            <span className="text-slate-300">
              115-Slot CGC Cells: <strong className="text-cyan-300">{cgcSlotCount}</strong>
            </span>
          </div>
        </div>
        {topScarcityIndex.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {topScarcityIndex.map((row) => (
              <Link
                key={row.issue_id}
                href={`/comics/${row.issue_id}#supply-tear-sheet`}
                className="rounded border border-slate-800 bg-[#0B101C] p-3 hover:border-emerald-500/50 transition-colors"
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{row.era_name}</span>
                  <span>{row.publication_year}</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-white truncate">
                  {row.series} #{row.issue_number}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums">
                  <span className="text-cyan-300">
                    9.8 Pool:{" "}
                    {row.edition_theoretical_98_pool != null
                      ? row.edition_theoretical_98_pool.toLocaleString()
                      : "—"}
                  </span>
                  <span className="text-emerald-300">
                    {row.avg_cgc_98_price != null
                      ? `$${Number(row.avg_cgc_98_price).toLocaleString()}`
                      : "—"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Quantitative Analytics & Telemetry Desks */}
      <section className="mt-8 border-b border-slate-800 pb-8">
        <h2 className="text-sm font-mono uppercase tracking-[0.16em] text-slate-400 mb-4">
          Quantitative Analytics &amp; Telemetry Desks
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/analytics",
              tag: "PPCF & v5 Supply",
              title: "Quantitative Analytics",
              desc: "Evidence density, 341,596 supply issues, 12.78M CGC cells, and edition MOS multiples.",
              tone: "text-blue-300",
            },
            {
              href: "/analysis",
              tag: "Benchmark Indices",
              title: "Market Analysis",
              desc: "Clean index levels (CE70, PPIX 100), recovered historical baselines, and cross-era leaders.",
              tone: "text-emerald-300",
            },
            {
              href: "/telemetry",
              tag: "Regime & Stress",
              title: "Exchange Telemetry",
              desc: "Live market tick, 4-state regime, drawdown, stress index, and tectonic tier barometers.",
              tone: "text-cyan-300",
            },
            {
              href: "/constellation",
              tag: "C-Theory Matrix",
              title: "Financial Constellation",
              desc: "Gravitational cross-asset relative pricing anchored by Action Comics #1.",
              tone: "text-amber-300",
            },
            {
              href: "/screeners",
              tag: "Live RPC Screens",
              title: "Supply Screeners",
              desc: "Grading arbitrage, edition mispricings, condition sleepers, and cross-era index.",
              tone: "text-purple-300",
            },
            {
              href: "/methodology",
              tag: "6-Section Spec",
              title: "9-Era Supply Methodology",
              desc: "Closed-form physical attrition equations, channel multipliers, and B_max rules.",
              tone: "text-emerald-200",
            },
          ].map((desk) => (
            <Link
              key={desk.href}
              href={desk.href}
              className="p-5 rounded border border-slate-800 bg-[#080C14] hover:border-cyan-500/50 hover:bg-[#0B101C] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-mono uppercase tracking-wider ${desk.tone}`}>
                  {desk.tag}
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-100">{desk.title}</p>
              <p className="mt-1 text-xs text-slate-400">{desk.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Research Literature & Archives Hub */}
      <section className="mt-8 border-b border-slate-800 pb-8">
        <h2 className="text-sm font-mono uppercase tracking-[0.16em] text-slate-400 mb-4">Research & Literature Hub</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/research/white-papers"
            className="p-5 rounded border border-slate-800 bg-[#080C14] hover:border-sky-500/50 hover:bg-[#0B101C] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-sky-300">White Papers</span>
              <ArrowUpRight className="h-4 w-4 text-sky-400" />
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-100">Institutional Models</p>
            <p className="mt-1 text-xs text-slate-400">Quantitative frameworks & valuation methodologies.</p>
          </Link>

          <Link
            href="/research/scholarly-papers"
            className="p-5 rounded border border-slate-800 bg-[#080C14] hover:border-purple-500/50 hover:bg-[#0B101C] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-purple-300">Scholarly Papers</span>
              <ArrowUpRight className="h-4 w-4 text-purple-400" />
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-100">Academic Economics</p>
            <p className="mt-1 text-xs text-slate-400">Peer-reviewed literature & census float dynamics.</p>
          </Link>

          <Link
            href="/research/archive"
            className="p-5 rounded border border-slate-800 bg-[#080C14] hover:border-cyan-500/50 hover:bg-[#0B101C] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">News Archive</span>
              <ArrowUpRight className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-100">Historical Wire</p>
            <p className="mt-1 text-xs text-slate-400">Archived narrative intelligence & newsroom stories.</p>
          </Link>

          <Link
            href="/video-archive"
            className="p-5 rounded border border-slate-800 bg-[#080C14] hover:border-rose-500/50 hover:bg-[#0B101C] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-rose-300">Video Archive</span>
              <ArrowUpRight className="h-4 w-4 text-rose-400" />
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-100">Broadcast Reports</p>
            <p className="mt-1 text-xs text-slate-400">Anchor floor recordings & video presenter briefs.</p>
          </Link>
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Database className="h-4 w-4 text-sky-300" />
            <h2 className="text-sm uppercase tracking-[0.16em] text-slate-200">Catalog assets</h2>
          </div>
          <div className="divide-y divide-slate-800 border-y border-slate-800">
            {assets.map((asset) => (
              <Link key={asset.id} href={`/comics/${asset.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-[#0b0f15]">
                <div>
                  <p className="text-sm text-slate-100">{asset.series} <span className="text-slate-500">#{asset.issueNumber}</span></p>
                  <p className="mt-1 text-xs text-slate-500">{asset.publisher || "Publisher unlisted"} · {asset.source || "Clean catalog"}</p>
                </div>
                <span className="flex items-center gap-2 text-xs text-emerald-300">
                  {asset.indexValue === null ? "Unpriced" : `$${asset.indexValue.toFixed(2)}`}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
            {!assets.length && <p className="p-5 text-sm text-slate-500">No Clean catalog records are available.</p>}
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center gap-2">
            <Search className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm uppercase tracking-[0.16em] text-slate-200">Firm identities</h2>
          </div>
          <div className="divide-y divide-slate-800 border-y border-slate-800">
            {firms.map((firm) => (
              <Link key={firm!.firm_id} href={`/firms/${firm!.firm_id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-[#0b0f15]">
                <div>
                  <p className="text-sm text-slate-100">{firm!.firm_name}</p>
                  <p className="mt-1 text-xs text-slate-500">Institutional firm identity · {firm!.total_brokers} brokers</p>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-600" />
              </Link>
            ))}
            {!firms.length && <p className="p-5 text-sm text-slate-500">No Clean firm identity records are available.</p>}
          </div>
        </section>
      </div>
    </main>
    </div>
  );
}
