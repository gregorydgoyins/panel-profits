"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SupplyTearSheet } from "@/components/SupplyTearSheet";
import {
  Award,
  BarChart2,
  BookOpen,
  Eye,
  Flame,
  Layers,
  Radar,
  Scale,
  X,
} from "lucide-react";

type ScreenerTab =
  | "arbitrage"
  | "mispricing"
  | "sleepers"
  | "bluechip";

const ERA_OPTIONS = [
  "All Eras",
  "Platinum",
  "Golden",
  "Atomic",
  "Silver",
  "Bronze",
  "Copper",
  "Modern",
  "Independent",
  "Post-Modern",
];

interface GradingArbitrageRow {
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  variant: string | null;
  edition_scope: string;
  cover_url?: string | null;
  effective_cgc_total: number | null;
  effective_cgc_98: number | null;
  cgc_98_grade_yield_pct: number | null;
  cgc_98_sales_count: number | null;
  avg_cgc_98_price: number | null;
  raw_sales_count: number | null;
  avg_raw_price: number | null;
  net_98_grading_spread_usd: number | null;
  net_roi_pct: number | null;
  equity_ticker?: string | null;
}

interface EditionMispricingRow {
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  variant_issue_id: string;
  variant_edition_scope: string;
  cover_url?: string | null;
  variant_allocated_gross: number | null;
  variant_theoretical_98_pool: number | null;
  variant_avg_98_price: number | null;
  direct_allocated_gross: number | null;
  direct_theoretical_98_pool: number | null;
  direct_avg_98_price: number | null;
  supply_scarcity_multiple: number | null;
  price_premium_multiple: number | null;
  mispricing_opportunity_score: number | null;
  equity_ticker?: string | null;
}

interface ConditionSleeperRow {
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  edition_scope: string;
  cover_url?: string | null;
  effective_cgc_total: number | null;
  effective_cgc_98: number | null;
  cgc_98_grade_yield_pct: number | null;
  avg_cgc_98_price: number | null;
  avg_raw_price: number | null;
  net_98_grading_spread_usd: number | null;
  net_roi_pct: number | null;
  equity_ticker?: string | null;
}

interface CrossEraIndexRow {
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  edition_scope: string;
  cover_url?: string | null;
  parent_gross_printed: number | null;
  print_run_status: string;
  edition_theoretical_98_pool: number | null;
  effective_cgc_98: number | null;
  avg_cgc_98_price: number | null;
  scarcity_value_score: number | null;
  equity_ticker?: string | null;
}

function fmtUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

function fmtInt(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return Math.round(val).toLocaleString("en-US");
}

function fmtPct(val: number | null | undefined, digits = 1): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return `${val.toFixed(digits)}%`;
}

function CoverCell({
  issueId,
  coverUrl,
  series,
  issueNumber,
  publicationYear,
  equityTicker,
}: {
  issueId: string;
  coverUrl?: string | null;
  series: string;
  issueNumber: string;
  publicationYear: number;
  equityTicker?: string | null;
}) {
  return (
    <div className="flex items-center gap-3">
      <Link
        href={`/comics/${issueId}#supply-tear-sheet`}
        className="flex items-center gap-3 group"
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={`${series} #${issueNumber}`}
            className="h-11 w-8 rounded border border-slate-700 object-cover shrink-0"
          />
        ) : (
          <div className="flex h-11 w-8 shrink-0 items-center justify-center rounded border border-slate-800 bg-[#121622]">
            <BookOpen className="h-3.5 w-3.5 text-slate-600" />
          </div>
        )}
        <span className="font-semibold text-white group-hover:text-cyan-300 transition-colors">
          {series} #{issueNumber}{" "}
          <span className="text-slate-400 font-normal">({publicationYear})</span>
        </span>
      </Link>
      {equityTicker && (
        <Link
          href={`/equity/${encodeURIComponent(equityTicker)}`}
          className="shrink-0 rounded border border-emerald-500/40 bg-emerald-950/50 px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300 hover:bg-emerald-950/80 transition-colors"
        >
          Trade Equity [{equityTicker}] ↗
        </Link>
      )}
    </div>
  );
}

export default function ScreenersPage() {
  const [activeTab, setActiveTab] = useState<ScreenerTab>("arbitrage");
  const [selectedEra, setSelectedEra] = useState<string>("All Eras");
  const [binRadar, setBinRadar] = useState<boolean>(false);

  const [arbitrageRows, setArbitrageRows] = useState<GradingArbitrageRow[]>([]);
  const [mispricingRows, setMispricingRows] = useState<EditionMispricingRow[]>([]);
  const [sleeperRows, setSleeperRows] = useState<ConditionSleeperRow[]>([]);
  const [bluechipRows, setBluechipRows] = useState<CrossEraIndexRow[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [selectedRawCost, setSelectedRawCost] = useState<number | undefined>(undefined);

  useEffect(() => {
    let active = true;
    async function fetchScreener() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          tab: activeTab,
          era: selectedEra,
          binRadar: String(binRadar),
        });
        const resp = await fetch(`/api/supply/screeners?${params.toString()}`);
        const payload = (await resp.json().catch(() => ({}))) as {
          rows?: unknown[];
          error?: string;
        };
        if (!active) return;
        if (!resp.ok) {
          setError(payload.error || `HTTP ${resp.status}`);
        } else if (activeTab === "arbitrage") {
          setArbitrageRows((payload.rows as GradingArbitrageRow[]) || []);
        } else if (activeTab === "mispricing") {
          setMispricingRows((payload.rows as EditionMispricingRow[]) || []);
        } else if (activeTab === "sleepers") {
          setSleeperRows((payload.rows as ConditionSleeperRow[]) || []);
        } else if (activeTab === "bluechip") {
          setBluechipRows((payload.rows as CrossEraIndexRow[]) || []);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load screener");
        }
      }
      if (active) setLoading(false);
    }

    fetchScreener();
    return () => {
      active = false;
    };
  }, [activeTab, selectedEra, binRadar]);

  const tabs: { id: ScreenerTab; label: string; icon: React.ReactNode }[] = [
    { id: "arbitrage", label: "Grading Arbitrage", icon: <BarChart2 className="h-4 w-4" /> },
    { id: "mispricing", label: "Edition Mispricing", icon: <Scale className="h-4 w-4" /> },
    { id: "sleepers", label: "Condition Sleepers", icon: <Flame className="h-4 w-4" /> },
    { id: "bluechip", label: "Cross-Era Blue-Chip Index", icon: <Award className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-cyan-400">
            <Layers className="h-4 w-4" />
            <span>Collector Supply &amp; Scarcity Intelligence</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Market Supply Screeners
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Live Supabase RPC screens combining 9-era physical survival math, 115-slot CGC Census counts, and verified market pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0D1017] px-3 py-1.5 text-xs">
            <span className="uppercase tracking-wider text-slate-400 font-semibold">Era</span>
            <select
              value={selectedEra}
              onChange={(e) => setSelectedEra(e.target.value)}
              className="bg-transparent text-white font-semibold focus:outline-none"
            >
              {ERA_OPTIONS.map((era) => (
                <option key={era} value={era} className="bg-[#0D1017] text-white">
                  {era}
                </option>
              ))}
            </select>
          </label>

          {activeTab === "arbitrage" ? (
            <button
              type="button"
              onClick={() => setBinRadar((v) => !v)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                binRadar
                  ? "border-emerald-500/50 bg-emerald-950/50 text-emerald-300"
                  : "border-slate-700 bg-[#0D1017] text-slate-300 hover:border-slate-500"
              }`}
            >
              <Radar className="h-3.5 w-3.5" />
              <span>Show &amp; Bin Radar (&lt; $50 Raw)</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                isActive
                  ? "border-cyan-500/60 bg-cyan-950/40 text-cyan-200"
                  : "border-slate-800 bg-[#0D1017] text-slate-400 hover:text-slate-200 hover:border-slate-700"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {selectedIssueId ? (
        <div className="relative">
          <button
            type="button"
            onClick={() => setSelectedIssueId(null)}
            className="absolute right-4 top-4 z-10 rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
            aria-label="Close Tear Sheet"
          >
            <X className="h-4 w-4" />
          </button>
          <SupplyTearSheet issueId={selectedIssueId} initialRawCostUsd={selectedRawCost} />
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0B0E14]">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400 animate-pulse">
            Querying live Supabase screener...
          </div>
        ) : activeTab === "arbitrage" ? (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#111622] text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Issue</th>
                <th className="px-4 py-3">Era</th>
                <th className="px-4 py-3">Scope</th>
                <th className="px-4 py-3 text-right">9.8 Yield</th>
                <th className="px-4 py-3 text-right">Avg Raw</th>
                <th className="px-4 py-3 text-right">Avg CGC 9.8</th>
                <th className="px-4 py-3 text-right">Net Spread</th>
                <th className="px-4 py-3 text-right">Net ROI</th>
                <th className="px-4 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {arbitrageRows.map((r) => (
                <tr key={r.issue_id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-2.5">
                    <CoverCell
                      issueId={r.issue_id}
                      coverUrl={r.cover_url}
                      series={r.series}
                      issueNumber={r.issue_number}
                      publicationYear={r.publication_year}
                      equityTicker={r.equity_ticker}
                    />
                  </td>
                  <td className="px-4 py-2.5 text-slate-300">{r.era_name}</td>
                  <td className="px-4 py-2.5 font-mono text-cyan-300">{r.edition_scope}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtPct(r.cgc_98_grade_yield_pct)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtUsd(r.avg_raw_price)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtUsd(r.avg_cgc_98_price)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-400 font-semibold">
                    {fmtUsd(r.net_98_grading_spread_usd)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-300 font-bold">
                    {fmtPct(r.net_roi_pct)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIssueId(r.issue_id);
                        setSelectedRawCost(r.avg_raw_price ?? undefined);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold uppercase text-cyan-300 hover:border-cyan-500"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Tear Sheet</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : activeTab === "mispricing" ? (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#111622] text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Issue</th>
                <th className="px-4 py-3">Era</th>
                <th className="px-4 py-3">Scarce Variant</th>
                <th className="px-4 py-3 text-right">Variant 9.8 Pool</th>
                <th className="px-4 py-3 text-right">Direct 9.8 Pool</th>
                <th className="px-4 py-3 text-right">Supply Multiple</th>
                <th className="px-4 py-3 text-right">Variant 9.8 $</th>
                <th className="px-4 py-3 text-right">Direct 9.8 $</th>
                <th className="px-4 py-3 text-right">Score</th>
                <th className="px-4 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {mispricingRows.map((r) => (
                <tr key={r.variant_issue_id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-2.5">
                    <CoverCell
                      issueId={r.variant_issue_id}
                      coverUrl={r.cover_url}
                      series={r.series}
                      issueNumber={r.issue_number}
                      publicationYear={r.publication_year}
                      equityTicker={r.equity_ticker}
                    />
                  </td>
                  <td className="px-4 py-2.5 text-slate-300">{r.era_name}</td>
                  <td className="px-4 py-2.5 font-mono text-amber-300">{r.variant_edition_scope}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtInt(r.variant_theoretical_98_pool)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-400">
                    {fmtInt(r.direct_theoretical_98_pool)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-cyan-300 font-semibold">
                    {r.supply_scarcity_multiple ? `${r.supply_scarcity_multiple.toFixed(1)}x` : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtUsd(r.variant_avg_98_price)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-400">
                    {fmtUsd(r.direct_avg_98_price)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-400 font-bold">
                    {r.mispricing_opportunity_score?.toFixed(2) ?? "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIssueId(r.variant_issue_id);
                        setSelectedRawCost(undefined);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold uppercase text-cyan-300 hover:border-cyan-500"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Tear Sheet</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : activeTab === "sleepers" ? (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#111622] text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Issue</th>
                <th className="px-4 py-3">Era</th>
                <th className="px-4 py-3">Scope</th>
                <th className="px-4 py-3 text-right">CGC Total</th>
                <th className="px-4 py-3 text-right">CGC 9.8</th>
                <th className="px-4 py-3 text-right">9.8 Yield (&le;35%)</th>
                <th className="px-4 py-3 text-right">Avg Raw</th>
                <th className="px-4 py-3 text-right">Avg 9.8</th>
                <th className="px-4 py-3 text-right">Net ROI</th>
                <th className="px-4 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {sleeperRows.map((r) => (
                <tr key={r.issue_id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-2.5">
                    <CoverCell
                      issueId={r.issue_id}
                      coverUrl={r.cover_url}
                      series={r.series}
                      issueNumber={r.issue_number}
                      publicationYear={r.publication_year}
                      equityTicker={r.equity_ticker}
                    />
                  </td>
                  <td className="px-4 py-2.5 text-slate-300">{r.era_name}</td>
                  <td className="px-4 py-2.5 font-mono text-cyan-300">{r.edition_scope}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtInt(r.effective_cgc_total)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-purple-300">
                    {fmtInt(r.effective_cgc_98)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-rose-300 font-semibold">
                    {fmtPct(r.cgc_98_grade_yield_pct)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtUsd(r.avg_raw_price)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtUsd(r.avg_cgc_98_price)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-emerald-400 font-bold">
                    {fmtPct(r.net_roi_pct)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIssueId(r.issue_id);
                        setSelectedRawCost(r.avg_raw_price ?? undefined);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold uppercase text-cyan-300 hover:border-cyan-500"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Tear Sheet</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#111622] text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Issue</th>
                <th className="px-4 py-3">Era</th>
                <th className="px-4 py-3">Scope</th>
                <th className="px-4 py-3">Print Run</th>
                <th className="px-4 py-3 text-right">9.8 Pool</th>
                <th className="px-4 py-3 text-right">CGC 9.8</th>
                <th className="px-4 py-3 text-right">Avg CGC 9.8 $</th>
                <th className="px-4 py-3 text-right">Scarcity Score</th>
                <th className="px-4 py-3 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {bluechipRows.map((r) => (
                <tr key={r.issue_id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 py-2.5">
                    <CoverCell
                      issueId={r.issue_id}
                      coverUrl={r.cover_url}
                      series={r.series}
                      issueNumber={r.issue_number}
                      publicationYear={r.publication_year}
                      equityTicker={r.equity_ticker}
                    />
                  </td>
                  <td className="px-4 py-2.5 text-slate-300">{r.era_name}</td>
                  <td className="px-4 py-2.5 font-mono text-cyan-300">{r.edition_scope}</td>
                  <td className="px-4 py-2.5 font-mono text-slate-300">
                    {fmtInt(r.parent_gross_printed)} ({r.print_run_status})
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtInt(r.edition_theoretical_98_pool)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-purple-300">
                    {fmtInt(r.effective_cgc_98)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-200">
                    {fmtUsd(r.avg_cgc_98_price)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-amber-300 font-bold">
                    {r.scarcity_value_score?.toLocaleString("en-US", {
                      maximumFractionDigits: 2,
                    }) ?? "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIssueId(r.issue_id);
                        setSelectedRawCost(undefined);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] font-semibold uppercase text-cyan-300 hover:border-cyan-500"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Tear Sheet</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
