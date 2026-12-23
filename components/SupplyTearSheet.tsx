"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { PriceTimelineChart } from "@/components/PriceTimelineChart";
import { WatchlistButton } from "@/components/WatchlistButton";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Calculator,
  Check,
  Layers,
  Receipt,
  Scale,
  Share2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

export interface SupplyTearSheetProps {
  issueId: string;
  initialRawCostUsd?: number;
}

interface TearSheetSummary {
  issue_id: string;
  series: string;
  title?: string | null;
  issue_number: string;
  publication_year: number;
  era_name: string;
  edition_scope: string;
  variant?: string | null;
  scarcity_tier?: string | null;
  print_run_status: string;
  cgc_98_grade_yield_pct?: number | null;
  pool_saturation_pct?: number | null;
  parent_gross_printed?: number | null;
  edition_allocated_gross?: number | null;
  edition_net_distributed?: number | null;
  parent_est_surviving_central?: number | null;
  effective_cgc_total?: number | null;
  effective_cgc_98?: number | null;
  edition_latent_98_lower_bound?: number | null;
  avg_raw_price?: number | null;
  avg_cgc_98_price?: number | null;
  cover_url?: string | null;
  diamond_code?: string | null;
  market_asset_id?: string | null;
}

interface CgcSlotRow {
  label_category: string;
  grade: string;
  graded_count: number | null;
}

interface SiblingEditionRow {
  issue_id: string;
  edition_scope: string;
  variant: string | null;
  edition_allocated_gross: number | null;
  edition_theoretical_98_pool: number | null;
  avg_cgc_98_price: number | null;
}

interface VerifiedSaleRow {
  date?: string | null;
  grade?: string | null;
  grader?: string | null;
  venue?: string | null;
  price?: number | null;
  url?: string | null;
}

interface EvSimulationResponse {
  found: boolean;
  inputs: {
    raw_cost_usd: number;
    grading_fee_usd: number;
    total_capital_at_risk: number;
  };
  simulation_results: {
    is_positive_ev: boolean;
    expected_roi_pct: number;
    expected_net_profit_usd: number;
    expected_slab_value_usd: number;
  };
  nm_grade_probabilities: {
    prob_92: number;
    prob_94: number;
    prob_96: number;
    prob_98: number;
  };
  estimated_grade_values_usd: {
    val_92: number;
    val_94: number;
    val_96: number;
    val_98: number;
  };
}

const CGC_GRADES_ORDER = [
  "10.0", "9.9", "9.8", "9.6", "9.4", "9.2", "9.0",
  "8.5", "8.0", "7.5", "7.0", "6.5", "6.0", "5.5",
  "5.0", "4.5", "4.0", "3.5", "3.0", "2.5", "2.0",
  "1.5", "1.0/0.5",
];

const CGC_LABELS_ORDER = [
  "Universal",
  "Signature Series",
  "Restored",
  "Qualified",
  "Conserved",
];

function fmtInt(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return Math.round(val).toLocaleString("en-US");
}

function fmtUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

function fmtPct(val: number | null | undefined, digits = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return `${val.toFixed(digits)}%`;
}

function deriveScarcityTier(surviving: number | null | undefined): string {
  if (surviving === null || surviving === undefined) return "UNRATED";
  if (surviving < 2500) return "MICRO_SUPPLY";
  if (surviving < 15000) return "TIGHT_SUPPLY";
  if (surviving < 75000) return "MODERATE_SUPPLY";
  return "HIGH_SUPPLY";
}

function tierBadgeClass(tier: string | null | undefined): string {
  switch (tier) {
    case "MICRO_SUPPLY":
      return "border-rose-500/40 bg-rose-950/50 text-rose-300";
    case "TIGHT_SUPPLY":
      return "border-amber-500/40 bg-amber-950/50 text-amber-300";
    case "MODERATE_SUPPLY":
      return "border-cyan-500/40 bg-cyan-950/50 text-cyan-300";
    case "HIGH_SUPPLY":
      return "border-slate-600/50 bg-slate-800/60 text-slate-300";
    default:
      return "border-slate-700 bg-slate-900 text-slate-400";
  }
}

function statusBadgeClass(status: string | null | undefined): string {
  switch (status) {
    case "REPORTED":
      return "border-emerald-500/40 bg-emerald-950/50 text-emerald-300";
    case "DERIVED":
      return "border-sky-500/40 bg-sky-950/50 text-sky-300";
    case "MODELED":
      return "border-purple-500/40 bg-purple-950/50 text-purple-300";
    default:
      return "border-slate-700 bg-slate-900 text-slate-400";
  }
}

export function SupplyTearSheet({ issueId, initialRawCostUsd }: SupplyTearSheetProps) {
  const [summary, setSummary] = useState<TearSheetSummary | null>(null);
  const [slots, setSlots] = useState<CgcSlotRow[]>([]);
  const [siblings, setSiblings] = useState<SiblingEditionRow[]>([]);
  const [verifiedSales, setVerifiedSales] = useState<VerifiedSaleRow[]>([]);
  const [bibSpecs, setBibSpecs] = useState<Record<string, unknown> | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [diamondCode, setDiamondCode] = useState<string | null>(null);
  const [editionPool98, setEditionPool98] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [rpcWarning, setRpcWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [rawCost, setRawCost] = useState<string>(
    initialRawCostUsd !== undefined ? String(initialRawCostUsd) : "25"
  );
  const [gradingFee, setGradingFee] = useState<string>("45");
  const [evResult, setEvResult] = useState<EvSimulationResponse | null>(null);
  const [evLoading, setEvLoading] = useState(false);
  const [evError, setEvError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadSupplementaryData(sumObj: TearSheetSummary) {
      // 1. Sibling editions sharing (series, issue_number, publication_year)
      const { data: sibData } = await supabase
        .from("panel_profits_scarcity_roi_mv5")
        .select(
          "issue_id, edition_scope, variant, edition_allocated_gross, edition_theoretical_98_pool, avg_cgc_98_price"
        )
        .eq("series", sumObj.series)
        .eq("issue_number", sumObj.issue_number)
        .eq("publication_year", sumObj.publication_year)
        .order("edition_allocated_gross", { ascending: true });

      if (active && sibData) {
        setSiblings(sibData as SiblingEditionRow[]);
      }

      // 2. Cover art, diamond_code, bibliographic_specs & verified_sales_ledger from comics_market
      const marketLookupId = sumObj.market_asset_id || sumObj.issue_id;
      const { data: cmData } = await supabase
        .from("comics_market")
        .select("cover_url, diamond_code, bibliographic_specs, verified_sales_ledger")
        .eq("asset_id", marketLookupId)
        .maybeSingle();

      if (active && cmData) {
        setCoverUrl(cmData.cover_url || sumObj.cover_url || null);
        setDiamondCode(cmData.diamond_code || sumObj.diamond_code || null);
        if (cmData.bibliographic_specs && typeof cmData.bibliographic_specs === "object") {
          setBibSpecs(cmData.bibliographic_specs as Record<string, unknown>);
        }
        if (Array.isArray(cmData.verified_sales_ledger)) {
          setVerifiedSales((cmData.verified_sales_ledger as VerifiedSaleRow[]).slice(0, 10));
        }
      } else if (active) {
        setCoverUrl(sumObj.cover_url || null);
        setDiamondCode(sumObj.diamond_code || null);
      }
    }

    async function loadTearSheet() {
      setLoading(true);
      setError(null);
      setRpcWarning(null);
      setSiblings([]);
      setVerifiedSales([]);
      setBibSpecs(null);

      const { data, error: rpcErr } = await supabase.rpc(
        "get_issue_supply_tear_sheet",
        { p_issue_id: issueId }
      );

      if (!active) return;

      if (!rpcErr && data) {
        const payload = Array.isArray(data) ? data[0] : data;
        const sumObj: TearSheetSummary =
          payload.summary ?? payload.issue ?? payload;
        const slotList: CgcSlotRow[] =
          payload.cgc_115_slots ?? payload.census_slots ?? payload.slots ?? [];
        setSummary(sumObj);
        setSlots(slotList);
        if (
          initialRawCostUsd === undefined &&
          sumObj.avg_raw_price !== null &&
          sumObj.avg_raw_price !== undefined
        ) {
          setRawCost(String(sumObj.avg_raw_price));
        }
        await loadSupplementaryData(sumObj);
        if (active) setLoading(false);
        return;
      }

      // Fallback to MV5 + 115-slot table if get_issue_supply_tear_sheet returns a DB error
      setRpcWarning(
        rpcErr?.message || "Tear sheet RPC unavailable; loaded directly from MV5."
      );
      const { data: mvRow, error: mvErr } = await supabase
        .from("panel_profits_scarcity_roi_mv5")
        .select("*")
        .eq("issue_id", issueId)
        .maybeSingle();

      if (!active) return;

      if (mvErr || !mvRow) {
        setError(mvErr?.message || `Issue ${issueId} not found in supply model.`);
        setLoading(false);
        return;
      }

      const pool98 = mvRow.edition_theoretical_98_pool as number | null;
      const eff98 = mvRow.effective_cgc_98 as number | null;
      const satPct =
        pool98 && pool98 > 0 && eff98 !== null
          ? Number(((eff98 / pool98) * 100).toFixed(2))
          : null;

      const sumObj: TearSheetSummary = {
        issue_id: mvRow.issue_id,
        series: mvRow.series,
        title: mvRow.title,
        issue_number: mvRow.issue_number,
        publication_year: mvRow.publication_year,
        era_name: mvRow.era_name,
        edition_scope: mvRow.edition_scope,
        variant: mvRow.variant,
        scarcity_tier: deriveScarcityTier(mvRow.parent_est_surviving_central),
        print_run_status: mvRow.print_run_status,
        cgc_98_grade_yield_pct: mvRow.cgc_98_grade_yield_pct,
        pool_saturation_pct: satPct,
        parent_gross_printed: mvRow.parent_gross_printed,
        edition_allocated_gross: mvRow.edition_allocated_gross,
        edition_net_distributed: mvRow.edition_net_distributed,
        parent_est_surviving_central: mvRow.parent_est_surviving_central,
        effective_cgc_total: mvRow.effective_cgc_total,
        effective_cgc_98: mvRow.effective_cgc_98,
        edition_latent_98_lower_bound: mvRow.edition_latent_98_lower_bound,
        avg_raw_price: mvRow.avg_raw_price,
        avg_cgc_98_price: mvRow.avg_cgc_98_price,
        cover_url: mvRow.cover_url,
        diamond_code: mvRow.diamond_code,
        market_asset_id: mvRow.market_asset_id,
      };
      setEditionPool98(pool98);
      setSummary(sumObj);

      if (
        initialRawCostUsd === undefined &&
        mvRow.avg_raw_price !== null &&
        mvRow.avg_raw_price !== undefined
      ) {
        setRawCost(String(mvRow.avg_raw_price));
      }

      const { data: slotData } = await supabase
        .from("panel_profits_cgc_115_slots_v5")
        .select("label_category, grade, graded_count")
        .eq("series", mvRow.series)
        .eq("issue_number", mvRow.issue_number)
        .eq("publication_year", mvRow.publication_year);

      if (active && slotData) {
        setSlots(slotData as CgcSlotRow[]);
      }

      await loadSupplementaryData(sumObj);
      if (active) setLoading(false);
    }

    if (issueId) {
      loadTearSheet();
    }
    return () => {
      active = false;
    };
  }, [issueId, initialRawCostUsd]);

  async function runEvSimulation(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const rawNum = Number(rawCost);
    const feeNum = Number(gradingFee);
    if (!Number.isFinite(rawNum) || rawNum < 0 || !Number.isFinite(feeNum) || feeNum < 0) {
      setEvError("Enter valid non-negative USD amounts.");
      return;
    }
    setEvLoading(true);
    setEvError(null);
    const { data, error: simErr } = await supabase.rpc("simulate_cgc_grading_ev", {
      p_issue_id: issueId,
      p_raw_cost_usd: rawNum,
      p_grading_fee_usd: feeNum,
    });
    setEvLoading(false);
    if (simErr) {
      setEvError(simErr.message);
      return;
    }
    setEvResult(data as EvSimulationResponse);
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0D1017] p-6 animate-pulse space-y-4">
        <div className="h-6 w-1/3 rounded bg-slate-800" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="h-16 rounded bg-slate-800/70" />
          <div className="h-16 rounded bg-slate-800/70" />
          <div className="h-16 rounded bg-slate-800/70" />
          <div className="h-16 rounded bg-slate-800/70" />
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-5 text-sm text-rose-200 flex items-center gap-2.5">
        <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
        <span>{error || "Unable to load supply tear sheet."}</span>
      </div>
    );
  }

  const slotMap = new Map<string, number | null>();
  for (const s of slots) {
    slotMap.set(`${s.label_category}|${s.grade}`, s.graded_count);
  }

  const funnelSteps = [
    { label: "1. Parent Gross Printed", val: summary.parent_gross_printed, accent: "text-slate-100" },
    { label: "2. Edition Allocated Gross", val: summary.edition_allocated_gross, accent: "text-cyan-300" },
    { label: "3. Edition Net Distributed", val: summary.edition_net_distributed, accent: "text-sky-300" },
    { label: "4. Est. Surviving Central", val: summary.parent_est_surviving_central, accent: "text-amber-300" },
    { label: "5. Effective CGC Total", val: summary.effective_cgc_total, accent: "text-purple-300" },
    { label: "6. Latent 9.8 Lower Bound", val: summary.edition_latent_98_lower_bound, accent: "text-emerald-300" },
  ];

  const maxFunnel = Math.max(
    1,
    ...funnelSteps.map((s) => (typeof s.val === "number" && s.val > 0 ? s.val : 0))
  );

  const releaseDate = bibSpecs?.releaseDate ? String(bibSpecs.releaseDate) : null;

  return (
    <div className="space-y-6 rounded-xl border border-slate-800/90 bg-[#0B0E14] p-5 sm:p-6 text-slate-100 shadow-xl">
      {/* Header with Cover Art, Bibliographic Metadata & Collector Badges */}
      <div className="flex flex-col gap-5 border-b border-slate-800/80 pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-4">
          {coverUrl ? (
            <img
              src={coverUrl}
              alt={`${summary.series} #${summary.issue_number}`}
              className="h-28 w-20 rounded-lg border border-slate-700 object-cover shrink-0 shadow-md"
            />
          ) : (
            <div className="flex h-28 w-20 shrink-0 flex-col items-center justify-center rounded-lg border border-slate-800 bg-[#121622] text-center p-1.5">
              <BookOpen className="h-5 w-5 text-slate-600 mb-1" />
              <span className="text-[9px] uppercase tracking-wider text-slate-500">No Cover</span>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-400 font-semibold">
              <ShieldCheck className="h-4 w-4" />
              <span>Supply &amp; Scarcity Tear Sheet</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">{summary.era_name} Era ({summary.publication_year})</span>
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-white">
              {summary.series} #{summary.issue_number}
              {summary.variant ? (
                <span className="ml-2 text-sm font-medium text-slate-400">
                  ({summary.variant})
                </span>
              ) : null}
            </h2>
            {summary.title && summary.title !== summary.series ? (
              <p className="text-xs text-slate-300 mt-0.5">{summary.title}</p>
            ) : null}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span>
                Issue ID: <span className="font-mono text-slate-300">{summary.issue_id}</span>
              </span>
              <span>
                Scope: <span className="font-semibold text-slate-200">{summary.edition_scope}</span>
              </span>
              {diamondCode ? (
                <span>
                  Diamond: <span className="font-mono text-slate-300">{diamondCode}</span>
                </span>
              ) : null}
              {releaseDate ? (
                <span>
                  Release: <span className="font-mono text-slate-300">{releaseDate}</span>
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <WatchlistButton
            issueId={summary.issue_id}
            defaultRawPrice={summary.avg_raw_price}
            default98Price={summary.avg_cgc_98_price}
          />
          <button
            type="button"
            onClick={() => {
              const shareUrl = `${window.location.origin}/api/og/issue/${summary.issue_id}`;
              navigator.clipboard?.writeText(shareUrl);
              setCopiedShare(true);
              setTimeout(() => setCopiedShare(false), 1500);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-slate-500 transition-colors"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-300">Copied OG Link</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Copy Share Card Link</span>
              </>
            )}
          </button>
          <span
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold tracking-wider uppercase ${tierBadgeClass(
              summary.scarcity_tier
            )}`}
          >
            {summary.scarcity_tier || deriveScarcityTier(summary.parent_est_surviving_central)}
          </span>
          <span
            className={`rounded-md border px-2.5 py-1 text-xs font-semibold tracking-wider uppercase ${statusBadgeClass(
              summary.print_run_status
            )}`}
          >
            PRINT RUN: {summary.print_run_status}
          </span>
          <span className="rounded-md border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-slate-200">
            9.8 Yield: <span className="text-cyan-300">{fmtPct(summary.cgc_98_grade_yield_pct, 1)}</span>
          </span>
          <span className="rounded-md border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-slate-200">
            Pool Saturation: <span className="text-amber-300">{fmtPct(summary.pool_saturation_pct, 2)}</span>
          </span>
        </div>
      </div>

      {rpcWarning ? (
        <div className="rounded-lg border border-amber-500/30 bg-amber-950/20 px-3 py-2 text-xs text-amber-200 flex items-center gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>{rpcWarning}</span>
        </div>
      ) : null}

      {/* Sibling Edition Comparison Strip */}
      {siblings.length > 1 ? (
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <Scale className="h-4 w-4" />
            <span>Sibling Edition Comparison ({siblings.length} Editions)</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {siblings.map((sib) => {
              const isCurrent = sib.issue_id === summary.issue_id;
              return (
                <Link
                  key={sib.issue_id}
                  href={`/comics/${sib.issue_id}`}
                  className={`rounded-lg border p-3 transition-colors ${
                    isCurrent
                      ? "border-cyan-500/60 bg-cyan-950/30"
                      : "border-slate-800 bg-[#0F131C] hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      {sib.edition_scope}
                    </span>
                    {isCurrent ? (
                      <span className="text-[10px] font-semibold uppercase text-cyan-300">
                        Viewing
                      </span>
                    ) : null}
                  </div>
                  {sib.variant ? (
                    <div className="truncate text-[11px] text-slate-400 mt-0.5">{sib.variant}</div>
                  ) : null}
                  <div className="mt-2 grid grid-cols-3 gap-1 text-[11px]">
                    <div>
                      <div className="text-slate-500">Alloc.</div>
                      <div className="font-mono text-slate-200">{fmtInt(sib.edition_allocated_gross)}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">9.8 Pool</div>
                      <div className="font-mono text-emerald-300">{fmtInt(sib.edition_theoretical_98_pool)}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">Avg 9.8</div>
                      <div className="font-mono text-amber-300">{fmtUsd(sib.avg_cgc_98_price)}</div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Physical Attrition Funnel */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-300">
          <Layers className="h-4 w-4 text-cyan-400" />
          <span>Physical Attrition &amp; Latent 9.8 Funnel</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {funnelSteps.map((step) => {
            const pct =
              typeof step.val === "number" && step.val > 0
                ? Math.max(4, Math.round((step.val / maxFunnel) * 100))
                : 0;
            return (
              <div
                key={step.label}
                className="rounded-lg border border-slate-800 bg-[#0F131C] p-3"
              >
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  {step.label}
                </div>
                <div className={`mt-1 text-lg font-bold font-mono ${step.accent}`}>
                  {fmtInt(step.val)}
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Price vs. Census Timeline Chart */}
      <PriceTimelineChart
        issueId={summary.issue_id}
        effectiveCgc98={summary.effective_cgc_98}
        theoretical98Pool={editionPool98}
      />

      {/* Interactive CGC Submission EV Simulator + 115-Slot Matrix */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* EV Simulator + Verified Sales Ledger */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-[#0F131C] p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Calculator className="h-4 w-4" />
              <span>CGC Submission EV Simulator</span>
            </div>

            <form onSubmit={runEvSimulation} className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">
                  Raw Cost (USD)
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={rawCost}
                  onChange={(e) => setRawCost(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#07080B] px-3 py-2 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-slate-400">
                  Grading Fee (USD)
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={gradingFee}
                  onChange={(e) => setGradingFee(e.target.value)}
                  className="w-full rounded-md border border-slate-700 bg-[#07080B] px-3 py-2 text-sm text-white font-mono focus:border-cyan-500 focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={evLoading}
                className="col-span-2 rounded-md bg-emerald-600/90 hover:bg-emerald-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors disabled:opacity-50"
              >
                {evLoading ? "Simulating..." : "Run CGC Grading EV Simulation"}
              </button>
            </form>

            {evError ? <p className="text-xs text-rose-400">{evError}</p> : null}

            {evResult && evResult.found ? (
              <div className="space-y-3 border-t border-slate-800 pt-3">
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-md bg-[#07080B] p-2.5 border border-slate-800">
                    <div className="text-[10px] uppercase text-slate-400">Expected Value</div>
                    <div className="mt-0.5 text-sm font-bold font-mono text-white">
                      {fmtUsd(evResult.simulation_results.expected_slab_value_usd)}
                    </div>
                  </div>
                  <div className="rounded-md bg-[#07080B] p-2.5 border border-slate-800">
                    <div className="text-[10px] uppercase text-slate-400">Net Profit</div>
                    <div
                      className={`mt-0.5 text-sm font-bold font-mono ${
                        evResult.simulation_results.is_positive_ev
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {fmtUsd(evResult.simulation_results.expected_net_profit_usd)}
                    </div>
                  </div>
                  <div className="rounded-md bg-[#07080B] p-2.5 border border-slate-800">
                    <div className="text-[10px] uppercase text-slate-400">Expected ROI</div>
                    <div
                      className={`mt-0.5 text-sm font-bold font-mono ${
                        evResult.simulation_results.is_positive_ev
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {fmtPct(evResult.simulation_results.expected_roi_pct, 1)}
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 space-y-1">
                  <div className="flex justify-between">
                    <span>9.8 ({fmtPct(evResult.nm_grade_probabilities.prob_98 * 100, 1)})</span>
                    <span className="font-mono text-slate-200">{fmtUsd(evResult.estimated_grade_values_usd.val_98)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>9.6 ({fmtPct(evResult.nm_grade_probabilities.prob_96 * 100, 1)})</span>
                    <span className="font-mono text-slate-200">{fmtUsd(evResult.estimated_grade_values_usd.val_96)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>9.4 ({fmtPct(evResult.nm_grade_probabilities.prob_94 * 100, 1)})</span>
                    <span className="font-mono text-slate-200">{fmtUsd(evResult.estimated_grade_values_usd.val_94)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>9.2 ({fmtPct(evResult.nm_grade_probabilities.prob_92 * 100, 1)})</span>
                    <span className="font-mono text-slate-200">{fmtUsd(evResult.estimated_grade_values_usd.val_92)}</span>
                  </div>
                </div>
              </div>
            ) : evResult && !evResult.found ? (
              <p className="text-xs text-slate-400">
                No verified 9.8 market benchmark available to simulate EV for this issue.
              </p>
            ) : null}
          </div>

          {/* Recent Verified Sales Ledger */}
          <div className="rounded-xl border border-slate-800 bg-[#0F131C] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <Receipt className="h-4 w-4" />
                <span>Recent Verified Sales Ledger</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                Last {verifiedSales.length} txns
              </span>
            </div>
            {verifiedSales.length > 0 ? (
              <div className="max-h-56 overflow-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-[11px]">
                  <thead className="sticky top-0 bg-[#141925] text-[10px] uppercase text-slate-400">
                    <tr>
                      <th className="px-2.5 py-1.5">Date</th>
                      <th className="px-2.5 py-1.5">Grade</th>
                      <th className="px-2.5 py-1.5">Grader</th>
                      <th className="px-2.5 py-1.5">Venue</th>
                      <th className="px-2.5 py-1.5 text-right">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {verifiedSales.map((s, idx) => (
                      <tr key={`${s.date || ""}-${idx}`} className="hover:bg-slate-800/30">
                        <td className="px-2.5 py-1.5 font-mono text-slate-300">
                          {s.date || "—"}
                        </td>
                        <td className="px-2.5 py-1.5 font-mono text-cyan-300">
                          {s.grade || "—"}
                        </td>
                        <td className="px-2.5 py-1.5 text-slate-400">
                          {s.grader || "RAW"}
                        </td>
                        <td className="px-2.5 py-1.5 text-slate-400">
                          {s.venue || "—"}
                        </td>
                        <td className="px-2.5 py-1.5 text-right font-mono font-semibold text-emerald-400">
                          {fmtUsd(s.price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                No verified sales ledger entries recorded for this edition.
              </p>
            )}
          </div>
        </div>

        {/* 115-Slot CGC Census Matrix */}
        <div className="xl:col-span-7 rounded-xl border border-slate-800 bg-[#0F131C] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
              <Activity className="h-4 w-4" />
              <span>115-Slot CGC Census Matrix (10.0 → 0.5)</span>
            </div>
            <span className="text-xs font-mono text-slate-400">
              Total Graded: {fmtInt(summary.effective_cgc_total)}
            </span>
          </div>

          <div className="max-h-96 overflow-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#141925] text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-3 py-2">Grade</th>
                  {CGC_LABELS_ORDER.map((lbl) => (
                    <th key={lbl} className="px-3 py-2 text-right">
                      {lbl}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {CGC_GRADES_ORDER.map((grade) => (
                  <tr key={grade} className="hover:bg-slate-800/40">
                    <td className="px-3 py-1.5 font-mono font-semibold text-slate-200">
                      {grade}
                    </td>
                    {CGC_LABELS_ORDER.map((lbl) => {
                      const val = slotMap.get(`${lbl}|${grade}`);
                      return (
                        <td
                          key={lbl}
                          className={`px-3 py-1.5 text-right font-mono ${
                            val && val > 0 ? "text-cyan-300 font-semibold" : "text-slate-500"
                          }`}
                        >
                          {val === null || val === undefined ? "—" : val.toLocaleString("en-US")}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Unrecorded non-Universal grade breakdowns remain NULL (—) rather than fabricated zeros.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
