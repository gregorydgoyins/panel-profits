import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, BarChart3, GitCompareArrows, Layers } from "lucide-react";
import { getPanelTelemetry } from "@/lib/panel-profits/queries";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Market Analysis & Benchmark Relationships | Panel Profits",
  description:
    "Live Clean market indices (CE70, PPIX 100, PPIX Composite), recovered historical index baselines, and v5 cross-era scarcity comparisons.",
};

export default async function AnalysisPage() {
  const adminDb = createAdminServerClient();
  const [{ state, indices, recoveredIndices }, crossEraRes] = await Promise.all([
    getPanelTelemetry(),
    adminDb.rpc("screen_cross_era_index", { p_era: null, p_limit: 5 }),
  ]);

  const crossEraRows = Array.isArray(crossEraRes.data)
    ? (crossEraRes.data as Array<{
        issue_id: string;
        series: string;
        issue_number: string;
        publication_year: number;
        era_name: string;
        scarcity_value_score: number | null;
        edition_theoretical_98_pool: number | null;
        avg_cgc_98_price: number | null;
      }>)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Market Analysis & Benchmark Relationships",
    description:
      "Clean market index levels, recovered historical benchmarks, and cross-era v5 scarcity comparisons.",
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-slate-800 pb-7">
        <p className="text-[10px] font-mono uppercase tracking-[0.28em] text-emerald-300">
          Analysis / Benchmark Relationships
        </p>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-slate-100">
          Read the Market, Not a Mock Chart
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Current Clean index levels are shown separately from recovered historical Panel Profits specifications and live v5 cross-era scarcity rankings.
        </p>
      </header>

      <section className="grid gap-4 lg:grid-cols-3">
        {indices.map((index) => (
          <article key={index.index_id} className="rounded-xl border border-slate-800 bg-[#0b0f15] p-5">
            <BarChart3 className="h-5 w-5 text-emerald-300" />
            <h2 className="mt-6 text-lg font-semibold text-slate-100">{index.index_name}</h2>
            <p className="mt-1 text-xs text-slate-500">
              {index.index_type} · {index.constituent_count ?? "—"} constituents
            </p>
            <div className="mt-6 flex items-end justify-between font-mono tabular-nums">
              <span className="text-xs text-slate-500">Current</span>
              <span className="text-xl font-bold text-emerald-300">
                {index.current_value == null ? "Unpriced" : Number(index.current_value).toFixed(2)}
              </span>
            </div>
            <div className="mt-2 flex items-end justify-between font-mono tabular-nums">
              <span className="text-xs text-slate-500">Base</span>
              <span className="text-sm text-slate-300">
                {index.base_value == null ? "—" : Number(index.base_value).toFixed(2)}
              </span>
            </div>
          </article>
        ))}
      </section>

      {crossEraRows.length > 0 && (
        <section className="rounded-xl border border-slate-800 bg-[#0b0f15] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-slate-100">
                v5 Cross-Era Scarcity Index Leaders
              </h2>
            </div>
            <Link
              href="/analytics"
              className="inline-flex items-center gap-1 text-xs font-mono text-cyan-300 hover:text-cyan-200"
            >
              Full Analytics <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {crossEraRows.map((row) => (
              <Link
                key={row.issue_id}
                href={`/comics/${row.issue_id}#supply-tear-sheet`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 text-xs hover:bg-slate-900/50 px-2 rounded transition-colors"
              >
                <div>
                  <span className="font-semibold text-slate-100">
                    {row.series} #{row.issue_number} ({row.publication_year})
                  </span>
                  <span className="ml-2 font-mono text-slate-500">{row.era_name}</span>
                </div>
                <div className="flex items-center gap-4 font-mono tabular-nums">
                  <span className="text-cyan-300">
                    9.8 Pool:{" "}
                    {row.edition_theoretical_98_pool != null
                      ? Number(row.edition_theoretical_98_pool).toLocaleString("en-US")
                      : "—"}
                  </span>
                  <span className="text-emerald-300">
                    {row.avg_cgc_98_price != null
                      ? `$${Number(row.avg_cgc_98_price).toLocaleString("en-US")}`
                      : "—"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-slate-800 bg-[#0b0f15] p-6">
        <div className="flex items-center gap-3">
          <GitCompareArrows className="h-5 w-5 text-cyan-300" />
          <h2 className="text-xl font-semibold text-slate-100">
            Recovered Historical Index Systems
          </h2>
        </div>
        <div className="mt-5 divide-y divide-slate-800">
          {recoveredIndices.map((index) => (
            <div
              key={index.index_code}
              className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
            >
              <span className="text-sm text-slate-200">{index.display_name}</span>
              <span className="text-xs font-mono text-cyan-300">
                {index.production_status} · {index.notes}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-4 text-xs font-mono">
          <Link href="/telemetry" className="inline-flex items-center gap-1 text-cyan-200 hover:text-cyan-100">
            Open Telemetry <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/constellation" className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200">
            Financial Constellation <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link href="/methodology" className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200">
            9-Era Methodology <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <p className="text-xs font-mono text-slate-500">
        Live state: {state?.regime || "Unavailable"} · tick {state?.tick ?? "Unavailable"}
      </p>
    </main>
  );
}
