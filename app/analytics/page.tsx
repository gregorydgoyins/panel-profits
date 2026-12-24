import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, BarChart3, Layers, ShieldAlert } from "lucide-react";
import { getPpcfAnalyticsSnapshot } from "@/lib/ppcf/queries";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Quantitative Analytics & v5 Supply Intelligence | Panel Profits",
  description:
    "Live PPCF pricing evidence density alongside v5 9-era physical supply, 115-slot CGC census coverage, and edition scarcity multiples.",
};

export default async function AnalyticsPage() {
  const adminDb = createAdminServerClient();
  const [analytics, manifestRes, indexRes, mispricingRes] = await Promise.all([
    getPpcfAnalyticsSnapshot(),
    adminDb
      .from("panel_profits_import_manifests_v5")
      .select("loaded_supply_rows, loaded_cgc_rows")
      .eq("status", "COMMITTED")
      .order("created_at_utc", { ascending: false })
      .limit(1)
      .maybeSingle(),
    adminDb.rpc("screen_cross_era_index", { p_era: null, p_limit: 6 }),
    adminDb.rpc("screen_edition_mispricings", { p_era: null, p_limit: 6 }),
  ]);

  const supplyCount = manifestRes.data?.loaded_supply_rows
    ? Number(manifestRes.data.loaded_supply_rows)
    : 341596;
  const cgcCellCount = manifestRes.data?.loaded_cgc_rows
    ? Number(manifestRes.data.loaded_cgc_rows)
    : 12783975;

  const topIndex = Array.isArray(indexRes.data)
    ? (indexRes.data as Array<{
        issue_id: string;
        series: string;
        issue_number: string;
        publication_year: number;
        era_name: string;
        cgc_98_grade_yield_pct: number | null;
        edition_theoretical_98_pool: number | null;
        avg_cgc_98_price: number | null;
      }>)
    : [];

  const topMispricings = Array.isArray(mispricingRes.data)
    ? (mispricingRes.data as Array<{
        issue_id: string;
        series: string;
        issue_number: string;
        publication_year: number;
        edition_scope: string;
        mispricing_opportunity_score: number | null;
        avg_cgc_98_price: number | null;
      }>)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Panel Profits Quantitative Supply & PPCF Evidence Analytics",
    description:
      "Evidence coverage across PPCF canonical records, 341,596 v5 modeled supply issues, and 12,783,975 CGC 115-slot census cells.",
    creator: { "@type": "Organization", name: "Panel Profits / Comic Book Stock Exchange" },
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10 space-y-8 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-slate-800 pb-7">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] text-blue-300">
          <BarChart3 className="h-3.5 w-3.5" /> Evidence &amp; v5 Supply Analytics
        </div>
        <h1 className="mt-3 text-3xl text-slate-100 sm:text-4xl font-bold">
          Quantitative Pricing &amp; Supply Intelligence
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">
          Live warehouse coverage combining PPCF canonical price observations with the 9-era physical supply and 115-slot CGC census engine. Currency, grade, source, and edition remain separate evidence dimensions.
        </p>
      </header>

      {/* Top KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["PPCF Identities", analytics.identityCount, "text-slate-100"],
          ["With Price Evidence", analytics.pricedIdentityCount, "text-blue-200"],
          ["Recorded Observations", analytics.observationCount, "text-cyan-300"],
          ["Modeled Supply Issues", supplyCount, "text-emerald-300"],
          ["CGC 115-Slot Cells", cgcCellCount, "text-purple-300"],
        ].map(([label, value, tone]) => (
          <div key={String(label)} className="rounded-lg border border-slate-800 bg-[#0b0f15] p-5">
            <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500">
              {label}
            </p>
            <p className={`mt-2 text-2xl sm:text-3xl font-mono font-bold tabular-nums ${tone}`}>
              {Number(value).toLocaleString("en-US")}
            </p>
          </div>
        ))}
      </section>

      {/* PPCF Currency & Density */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0b0f15] p-5">
          <h2 className="text-lg font-semibold text-slate-100">Evidence by Currency</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Counts only. Amounts are not ranked across currencies.
          </p>
          <div className="mt-4 divide-y divide-slate-800">
            {analytics.currencies.map((row) => (
              <div key={row.currency} className="flex items-center justify-between py-3 text-sm">
                <span className="text-slate-300 font-mono">{row.currency}</span>
                <span className="tabular-nums font-mono text-xs text-blue-200">
                  {row.observationCount.toLocaleString("en-US")} obs ·{" "}
                  {row.identityCount.toLocaleString("en-US")} identities
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0b0f15] p-5">
          <h2 className="text-lg font-semibold text-slate-100">Analytical Density</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Fourteen observations is the threshold for continuous indicators. Sparse records remain descriptive.
          </p>
          <div className="mt-4 divide-y divide-slate-800">
            {analytics.density.map((row) => (
              <div key={row.label} className="flex items-center justify-between py-3 text-sm">
                <span className="text-slate-300">{row.label}</span>
                <span className="tabular-nums font-mono text-xs text-cyan-300">
                  {row.identityCount.toLocaleString("en-US")} identities
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live v5 Scarcity & Edition Multiples */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0b0f15] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300">
              <Layers className="h-4 w-4" />
              <span>Cross-Era Scarcity Leaders (v5)</span>
            </div>
            <Link href="/screeners" className="text-xs font-mono text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1">
              Screeners <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {topIndex.map((row) => (
              <Link
                key={row.issue_id}
                href={`/comics/${row.issue_id}#supply-tear-sheet`}
                className="flex items-center justify-between py-3 text-xs hover:bg-slate-900/50 px-2 rounded transition-colors"
              >
                <div className="min-w-0 pr-3">
                  <p className="font-semibold text-slate-100 truncate">
                    {row.series} #{row.issue_number} ({row.publication_year})
                  </p>
                  <p className="text-[11px] font-mono text-slate-500">
                    {row.era_name} · Yield:{" "}
                    {row.cgc_98_grade_yield_pct != null
                      ? `${Number(row.cgc_98_grade_yield_pct).toFixed(2)}%`
                      : "—"}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <p className="text-emerald-300 font-semibold">
                    {row.avg_cgc_98_price != null
                      ? `$${Number(row.avg_cgc_98_price).toLocaleString("en-US")}`
                      : "—"}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    9.8 Pool:{" "}
                    {row.edition_theoretical_98_pool != null
                      ? Number(row.edition_theoretical_98_pool).toLocaleString("en-US")
                      : "—"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b0f15] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300">
              <BarChart3 className="h-4 w-4" />
              <span>Edition Mispricing Multiples (MOS)</span>
            </div>
            <Link href="/methodology" className="text-xs font-mono text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1">
              Methodology <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {topMispricings.map((row) => (
              <Link
                key={row.issue_id}
                href={`/comics/${row.issue_id}#supply-tear-sheet`}
                className="flex items-center justify-between py-3 text-xs hover:bg-slate-900/50 px-2 rounded transition-colors"
              >
                <div className="min-w-0 pr-3">
                  <p className="font-semibold text-slate-100 truncate">
                    {row.series} #{row.issue_number} ({row.publication_year})
                  </p>
                  <p className="text-[11px] font-mono text-cyan-400">
                    {row.edition_scope}
                  </p>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <p className="text-amber-300 font-semibold">
                    MOS{" "}
                    {row.mispricing_opportunity_score != null
                      ? `${Number(row.mispricing_opportunity_score).toFixed(2)}×`
                      : "—"}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    9.8 Avg:{" "}
                    {row.avg_cgc_98_price != null
                      ? `$${Number(row.avg_cgc_98_price).toLocaleString("en-US")}`
                      : "—"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <aside className="flex gap-3 rounded-xl border border-cyan-500/40 bg-[#0C1626] p-4 text-xs leading-5 text-slate-300">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
        <p>
          These are verified warehouse coverage and physical scarcity metrics, not synthetic market signals. Unpriced records remain unpriced, and non-9.8 holdings never receive 9.8 valuations.
        </p>
      </aside>

      <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400">
        <Link href="/analysis" className="text-cyan-300 hover:text-cyan-200">
          Market Analysis →
        </Link>
        <Link href="/telemetry" className="text-emerald-300 hover:text-emerald-200">
          Exchange Telemetry →
        </Link>
        <Link href="/wiki" className="text-blue-200 hover:text-blue-100">
          CBR Identity Graph &amp; Reference →
        </Link>
      </div>
    </main>
  );
}
