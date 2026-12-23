"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { SupplyTearSheet } from "@/components/SupplyTearSheet";
import {
  Briefcase,
  FileSpreadsheet,
  PieChart,
  Sparkles,
  Upload,
  X,
} from "lucide-react";

interface CsvHoldingInput {
  issue_id?: string;
  series: string;
  issue_number: string;
  publication_year: number;
  grade: string;
  quantity: number;
}

interface Mv5Row {
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  edition_scope: string;
  parent_est_surviving_central: number | null;
  effective_cgc_98: number | null;
  cgc_98_grade_yield_pct: number | null;
  avg_cgc_98_price: number | null;
  avg_raw_price: number | null;
  latest_sale_price: number | null;
  net_98_grading_spread_usd: number | null;
  net_roi_pct: number | null;
}

interface MatchedHolding {
  input: CsvHoldingInput;
  mv: Mv5Row;
  unitValueUsd: number;
  totalValueUsd: number;
  scarcityScore: number;
  isRaw: boolean;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parsePortfolioCsv(text: string): CsvHoldingInput[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return [];

  const firstCols = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const hasStandardHeader =
    firstCols.includes("series") &&
    firstCols.includes("issue_number") &&
    firstCols.includes("publication_year");

  if (hasStandardHeader) {
    const idxId = firstCols.indexOf("issue_id");
    const idxSeries = firstCols.indexOf("series");
    const idxIssue = firstCols.indexOf("issue_number");
    const idxYear = firstCols.indexOf("publication_year");
    const idxGrade = firstCols.indexOf("grade");
    const idxQty = firstCols.indexOf("quantity");

    const rows: CsvHoldingInput[] = [];
    for (let i = 1; i < lines.length; i += 1) {
      const cols = parseCsvLine(lines[i]);
      const series = cols[idxSeries] || "";
      const issue_number = cols[idxIssue] || "";
      const publication_year = Number(cols[idxYear]);
      const grade = idxGrade >= 0 ? cols[idxGrade] || "Raw" : "Raw";
      const quantity = idxQty >= 0 && Number(cols[idxQty]) > 0 ? Number(cols[idxQty]) : 1;
      const issue_id = idxId >= 0 ? cols[idxId] || undefined : undefined;
      if (!issue_id && (!series || !issue_number || !Number.isFinite(publication_year))) continue;
      rows.push({ issue_id, series, issue_number, publication_year, grade, quantity });
    }
    return rows;
  }

  // PriceCharting / collection_CGC_9_8.csv format:
  // col0=issue_id, col1="Title #Issue (Year)", col2="Comic Books Series", col4="CGC 9.8", col9=qty
  const rows: CsvHoldingInput[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 5 || !/^\d+$/.test(cols[0])) continue;
    const issue_id = cols[0];
    const titleCol = cols[1] || "";
    const seriesCol = (cols[2] || "").replace(/^Comic Books\s+/i, "").trim();
    const issueMatch = titleCol.match(/#([^\s(]+)/);
    const yearMatch = titleCol.match(/\((\d{4})\)/);
    const grade = cols[4] || "Raw";
    const quantity = cols.length > 9 && Number(cols[9]) > 0 ? Number(cols[9]) : 1;

    rows.push({
      issue_id,
      series: seriesCol || titleCol.split("#")[0].trim(),
      issue_number: issueMatch ? issueMatch[1] : "",
      publication_year: yearMatch ? Number(yearMatch[1]) : 0,
      grade,
      quantity,
    });
  }
  return rows;
}

function fmtUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export default function PortfolioAuditPage() {
  const [matched, setMatched] = useState<MatchedHolding[]>([]);
  const [unmatchedCount, setUnmatchedCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [selectedRawCost, setSelectedRawCost] = useState<number | undefined>(undefined);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setError(null);
    setLoading(true);

    try {
      const text = await file.text();
      const parsed = parsePortfolioCsv(text);
      if (parsed.length === 0) {
        throw new Error("No valid holding rows found in CSV.");
      }

      const byIdLookup = new Map<string, Mv5Row>();
      const byKeyLookup = new Map<string, Mv5Row>();

      const idsToFetch = Array.from(
        new Set(parsed.map((r) => r.issue_id).filter((id): id is string => Boolean(id)))
      );

      for (let i = 0; i < idsToFetch.length; i += 250) {
        const chunk = idsToFetch.slice(i, i + 250);
        const { data, error: qErr } = await supabase
          .from("panel_profits_scarcity_roi_mv5")
          .select(
            "issue_id, series, issue_number, publication_year, era_name, edition_scope, parent_est_surviving_central, effective_cgc_98, cgc_98_grade_yield_pct, avg_cgc_98_price, avg_raw_price, latest_sale_price, net_98_grading_spread_usd, net_roi_pct"
          )
          .in("issue_id", chunk);
        if (qErr) throw new Error(qErr.message);
        for (const row of (data as Mv5Row[]) || []) {
          byIdLookup.set(row.issue_id, row);
        }
      }

      const seriesWithoutId = Array.from(
        new Set(parsed.filter((r) => !r.issue_id && r.series).map((r) => r.series))
      );

      for (let i = 0; i < seriesWithoutId.length; i += 40) {
        const chunk = seriesWithoutId.slice(i, i + 40);
        const { data, error: qErr } = await supabase
          .from("panel_profits_scarcity_roi_mv5")
          .select(
            "issue_id, series, issue_number, publication_year, era_name, edition_scope, parent_est_surviving_central, effective_cgc_98, cgc_98_grade_yield_pct, avg_cgc_98_price, avg_raw_price, latest_sale_price, net_98_grading_spread_usd, net_roi_pct"
          )
          .in("series", chunk);

        if (qErr) throw new Error(qErr.message);
        for (const row of (data as Mv5Row[]) || []) {
          const key = `${row.series.toLowerCase()}|${row.issue_number.toLowerCase()}|${row.publication_year}`;
          if (!byKeyLookup.has(key) || row.edition_scope === "DIRECT") {
            byKeyLookup.set(key, row);
          }
        }
      }

      const matchedList: MatchedHolding[] = [];
      let missed = 0;

      for (const h of parsed) {
        const mv =
          (h.issue_id ? byIdLookup.get(h.issue_id) : undefined) ||
          byKeyLookup.get(
            `${h.series.toLowerCase()}|${h.issue_number.toLowerCase()}|${h.publication_year}`
          );
        if (!mv) {
          missed += 1;
          continue;
        }
        const gradeLow = h.grade.toLowerCase();
        const isRaw =
          gradeLow === "raw" ||
          gradeLow === "ungraded" ||
          gradeLow === "";
        const is98 = gradeLow.includes("9.8");
        const unitVal = is98
          ? mv.avg_cgc_98_price ?? mv.latest_sale_price ?? mv.avg_raw_price ?? 0
          : isRaw
            ? mv.avg_raw_price ?? mv.latest_sale_price ?? 0
            : mv.latest_sale_price ?? mv.avg_raw_price ?? 0;

        const surv = mv.parent_est_surviving_central;
        const scarcityScore =
          surv && surv > 0
            ? Math.min(100, Math.max(1, Math.round(100 - Math.log10(surv) * 16)))
            : 50;

        matchedList.push({
          input: h,
          mv,
          unitValueUsd: unitVal,
          totalValueUsd: unitVal * h.quantity,
          scarcityScore,
          isRaw,
        });
      }

      setMatched(matchedList);
      setUnmatchedCount(missed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to audit CSV.");
    } finally {
      setLoading(false);
    }
  }

  const auditStats = useMemo(() => {
    const totalValue = matched.reduce((acc, m) => acc + m.totalValueUsd, 0);
    const totalUnits = matched.reduce((acc, m) => acc + m.input.quantity, 0);
    const weightedScarcity =
      totalValue > 0
        ? matched.reduce((acc, m) => acc + m.scarcityScore * m.totalValueUsd, 0) /
          totalValue
        : matched.length > 0
          ? matched.reduce((acc, m) => acc + m.scarcityScore, 0) / matched.length
          : 0;

    const eraTotals = new Map<string, { count: number; valueUsd: number }>();
    for (const m of matched) {
      const prev = eraTotals.get(m.mv.era_name) || { count: 0, valueUsd: 0 };
      eraTotals.set(m.mv.era_name, {
        count: prev.count + m.input.quantity,
        valueUsd: prev.valueUsd + m.totalValueUsd,
      });
    }

    const gradingCandidates = matched
      .filter((m) => m.isRaw && (m.mv.net_98_grading_spread_usd ?? 0) > 0)
      .sort(
        (a, b) =>
          (b.mv.net_98_grading_spread_usd ?? 0) -
          (a.mv.net_98_grading_spread_usd ?? 0)
      )
      .slice(0, 15);

    const topHoldings = [...matched]
      .sort((a, b) => b.totalValueUsd - a.totalValueUsd || b.scarcityScore - a.scarcityScore)
      .slice(0, 10);

    return {
      totalValue,
      totalUnits,
      weightedScarcity,
      eraBreakdown: Array.from(eraTotals.entries()).sort(
        (a, b) => b[1].valueUsd - a[1].valueUsd
      ),
      gradingCandidates,
      topHoldings,
    };
  }, [matched]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-purple-400">
            <Briefcase className="h-4 w-4" />
            <span>Personal Collection Intelligence</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Collector Portfolio Scarcity Audit
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Upload a collection CSV (standard{" "}
            <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-cyan-300">
              series, issue_number, publication_year, grade
            </code>{" "}
            or PriceCharting export) to audit against{" "}
            <span className="font-mono text-slate-300">panel_profits_scarcity_roi_mv5</span>.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-cyan-200 hover:bg-cyan-900/50 transition-colors">
          <Upload className="h-4 w-4" />
          <span>{fileName ? `Uploaded: ${fileName}` : "Upload Collection CSV"}</span>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-[#0D1017] p-8 text-center text-sm text-slate-400 animate-pulse">
          Matching holdings against live Supabase MV5...
        </div>
      ) : null}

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

      {matched.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#0B0E14] p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Total Portfolio Value
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-emerald-400">
                {fmtUsd(auditStats.totalValue)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B0E14] p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Matched Holdings
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-white">
                {auditStats.totalUnits.toLocaleString("en-US")}{" "}
                <span className="text-xs font-normal text-slate-400">
                  ({unmatchedCount} unmatched)
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B0E14] p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Weighted Scarcity Score
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-cyan-300">
                {auditStats.weightedScarcity.toFixed(1)} / 100
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#0B0E14] p-4">
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                Raw-to-9.8 Candidates
              </div>
              <div className="mt-1 text-2xl font-bold font-mono text-amber-300">
                {auditStats.gradingCandidates.length}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#0B0E14] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                <PieChart className="h-4 w-4" />
                <span>Era Concentration</span>
              </div>
              <div className="space-y-2.5">
                {auditStats.eraBreakdown.map(([era, info]) => {
                  const pct =
                    auditStats.totalValue > 0
                      ? (info.valueUsd / auditStats.totalValue) * 100
                      : 0;
                  return (
                    <div key={era} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-200">
                          {era} ({info.count.toLocaleString("en-US")})
                        </span>
                        <span className="font-mono text-slate-300">
                          {fmtUsd(info.valueUsd)} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-cyan-500"
                          style={{ width: `${Math.max(3, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-[#0B0E14] p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                <Sparkles className="h-4 w-4" />
                <span>
                  {auditStats.gradingCandidates.length > 0
                    ? "Top Raw-to-9.8 Grading Candidates in Your Collection"
                    : "Top Holdings by Value & Scarcity"}
                </span>
              </div>
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-[#111622] text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-3 py-2">Issue</th>
                      <th className="px-3 py-2">Era</th>
                      <th className="px-3 py-2">Grade</th>
                      <th className="px-3 py-2 text-right">Scarcity</th>
                      <th className="px-3 py-2 text-right">Est. Value</th>
                      <th className="px-3 py-2 text-right">Net 9.8 Spread</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {(auditStats.gradingCandidates.length > 0
                      ? auditStats.gradingCandidates
                      : auditStats.topHoldings
                    ).map((m, idx) => (
                      <tr
                        key={`${m.mv.issue_id}-${idx}`}
                        onClick={() => {
                          setSelectedIssueId(m.mv.issue_id);
                          setSelectedRawCost(m.mv.avg_raw_price ?? undefined);
                        }}
                        className="cursor-pointer hover:bg-slate-800/40"
                      >
                        <td className="px-3 py-2 font-semibold text-white">
                          <Link
                            href={`/comics/${m.mv.issue_id}`}
                            onClick={(ev) => ev.stopPropagation()}
                            className="hover:text-cyan-300"
                          >
                            {m.mv.series} #{m.mv.issue_number} ({m.mv.publication_year})
                          </Link>
                        </td>
                        <td className="px-3 py-2 text-slate-300">{m.mv.era_name}</td>
                        <td className="px-3 py-2 font-mono text-cyan-300">{m.input.grade}</td>
                        <td className="px-3 py-2 text-right font-mono text-amber-300">
                          {m.scarcityScore}/100
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-slate-200">
                          {fmtUsd(m.totalValueUsd)}
                        </td>
                        <td className="px-3 py-2 text-right font-mono text-emerald-400 font-semibold">
                          {fmtUsd(m.mv.net_98_grading_spread_usd)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : !loading ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-[#0B0E14] p-10 text-center space-y-2">
          <FileSpreadsheet className="mx-auto h-8 w-8 text-slate-500" />
          <p className="text-sm font-medium text-slate-300">
            Upload a collection CSV to run your live scarcity &amp; grading audit.
          </p>
          <p className="text-xs text-slate-500">
            Example row: <span className="font-mono">Incredible Hulk,181,1974,Raw,1</span>
          </p>
        </div>
      ) : null}
    </div>
  );
}
