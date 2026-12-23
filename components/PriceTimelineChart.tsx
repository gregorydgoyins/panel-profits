"use client";

import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Activity, TrendingUp } from "lucide-react";

export interface PriceTimelineChartProps {
  issueId: string;
  effectiveCgc98?: number | null;
  theoretical98Pool?: number | null;
}

interface TimelinePoint {
  month: string;
  avg_98_price: number | null;
  avg_raw_price: number | null;
  sales_volume: number;
}

interface MonthlyObsRow {
  track_grade: string;
  observed_date: string;
  price_usd: number;
}

function fmtUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function PriceTimelineChart({
  issueId,
  effectiveCgc98,
  theoretical98Pool,
}: PriceTimelineChartProps) {
  const [points, setPoints] = useState<TimelinePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [show98, setShow98] = useState(true);
  const [showRaw, setShowRaw] = useState(true);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTimeline() {
      setLoading(true);
      const [rpcRes, obsRes] = await Promise.all([
        supabase.rpc("get_issue_price_vs_census_timeline", { p_issue_id: issueId }),
        supabase
          .from("monthly_timeline_observations")
          .select("track_grade, observed_date, price_usd")
          .eq("catalog_id", issueId)
          .order("observed_date", { ascending: true })
          .limit(240),
      ]);

      if (!active) return;

      const byMonth = new Map<
        string,
        { sum98: number; cnt98: number; sumRaw: number; cntRaw: number; vol: number }
      >();

      const rpcPayload = rpcRes.data as { timeline?: TimelinePoint[] } | null;
      if (rpcPayload?.timeline && Array.isArray(rpcPayload.timeline)) {
        for (const pt of rpcPayload.timeline) {
          const cur = byMonth.get(pt.month) || {
            sum98: 0,
            cnt98: 0,
            sumRaw: 0,
            cntRaw: 0,
            vol: 0,
          };
          if (pt.avg_98_price !== null && pt.avg_98_price !== undefined) {
            cur.sum98 += Number(pt.avg_98_price);
            cur.cnt98 += 1;
          }
          if (pt.avg_raw_price !== null && pt.avg_raw_price !== undefined) {
            cur.sumRaw += Number(pt.avg_raw_price);
            cur.cntRaw += 1;
          }
          cur.vol += Number(pt.sales_volume || 0);
          byMonth.set(pt.month, cur);
        }
      }

      if (obsRes.data && Array.isArray(obsRes.data)) {
        for (const row of obsRes.data as MonthlyObsRow[]) {
          const month = String(row.observed_date || "").slice(0, 7);
          if (!month) continue;
          const cur = byMonth.get(month) || {
            sum98: 0,
            cnt98: 0,
            sumRaw: 0,
            cntRaw: 0,
            vol: 0,
          };
          const g = String(row.track_grade || "").toUpperCase();
          if (g.includes("9.8")) {
            cur.sum98 += Number(row.price_usd);
            cur.cnt98 += 1;
          } else if (g.includes("RAW")) {
            cur.sumRaw += Number(row.price_usd);
            cur.cntRaw += 1;
          }
          cur.vol += 1;
          byMonth.set(month, cur);
        }
      }

      const merged: TimelinePoint[] = Array.from(byMonth.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, agg]) => ({
          month,
          avg_98_price: agg.cnt98 > 0 ? agg.sum98 / agg.cnt98 : null,
          avg_raw_price: agg.cntRaw > 0 ? agg.sumRaw / agg.cntRaw : null,
          sales_volume: agg.vol,
        }));

      setPoints(merged);
      setLoading(false);
    }

    if (issueId) loadTimeline();
    return () => {
      active = false;
    };
  }, [issueId]);

  const momentum = useMemo(() => {
    if (
      theoretical98Pool === null ||
      theoretical98Pool === undefined ||
      theoretical98Pool <= 0 ||
      effectiveCgc98 === null ||
      effectiveCgc98 === undefined
    ) {
      return {
        label: "UNRATED MOMENTUM",
        cls: "border-slate-700 bg-slate-900 text-slate-400",
      };
    }
    const satPct = (effectiveCgc98 / theoretical98Pool) * 100;
    if (satPct < 5) {
      return {
        label: `SCARCITY LOCKED (${satPct.toFixed(1)}% Pool Graded)`,
        cls: "border-emerald-500/40 bg-emerald-950/50 text-emerald-300",
      };
    }
    if (satPct < 20) {
      return {
        label: `MODERATE ABSORPTION (${satPct.toFixed(1)}% Pool Graded)`,
        cls: "border-cyan-500/40 bg-cyan-950/50 text-cyan-300",
      };
    }
    return {
      label: `CENSUS DILUTION RISK (${satPct.toFixed(1)}% Pool Graded)`,
      cls: "border-amber-500/40 bg-amber-950/50 text-amber-300",
    };
  }, [effectiveCgc98, theoretical98Pool]);

  const chart = useMemo(() => {
    if (points.length === 0) return null;
    const width = 680;
    const height = 210;
    const padL = 56;
    const padR = 16;
    const padT = 16;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const prices: number[] = [];
    for (const p of points) {
      if (show98 && p.avg_98_price !== null) prices.push(p.avg_98_price);
      if (showRaw && p.avg_raw_price !== null) prices.push(p.avg_raw_price);
    }
    const maxPrice = Math.max(1, ...prices);
    const maxVol = Math.max(1, ...points.map((p) => p.sales_volume));

    const xAt = (idx: number) =>
      points.length === 1 ? padL + innerW / 2 : padL + (idx / (points.length - 1)) * innerW;
    const yAt = (val: number) => padT + innerH - (val / maxPrice) * innerH;

    const path98 = points
      .map((p, i) =>
        p.avg_98_price !== null ? `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.avg_98_price).toFixed(1)}` : null
      )
      .filter(Boolean)
      .join(" ")
      .replace(/^L/, "M");

    const pathRaw = points
      .map((p, i) =>
        p.avg_raw_price !== null ? `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.avg_raw_price).toFixed(1)}` : null
      )
      .filter(Boolean)
      .join(" ")
      .replace(/^L/, "M");

    return { width, height, padL, padT, innerW, innerH, maxPrice, maxVol, xAt, yAt, path98, pathRaw };
  }, [points, show98, showRaw]);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0F131C] p-4 h-52 animate-pulse" />
    );
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0F131C] p-4 sm:p-5 space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
          <TrendingUp className="h-4 w-4" />
          <span>Price vs. Census Trajectory ({points.length} Months)</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${momentum.cls}`}>
            {momentum.label}
          </span>
          <button
            type="button"
            onClick={() => setShow98((v) => !v)}
            className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
              show98
                ? "border-emerald-500/50 bg-emerald-950/40 text-emerald-300"
                : "border-slate-700 text-slate-500"
            }`}
          >
            CGC 9.8
          </button>
          <button
            type="button"
            onClick={() => setShowRaw((v) => !v)}
            className={`rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
              showRaw
                ? "border-sky-500/50 bg-sky-950/40 text-sky-300"
                : "border-slate-700 text-slate-500"
            }`}
          >
            Raw
          </button>
        </div>
      </div>

      {!chart ? (
        <div className="flex h-36 items-center justify-center rounded-lg border border-dashed border-slate-800 text-xs text-slate-500">
          <Activity className="mr-2 h-4 w-4" />
          No monthly price timeline observations recorded yet for this issue.
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${chart.width} ${chart.height}`}
            className="w-full h-52 overflow-visible"
            onMouseLeave={() => setHoverIdx(null)}
          >
            {/* Grid lines */}
            {[0, 0.5, 1].map((frac) => {
              const y = chart.padT + chart.innerH * (1 - frac);
              return (
                <g key={frac}>
                  <line
                    x1={chart.padL}
                    x2={chart.padL + chart.innerW}
                    y1={y}
                    y2={y}
                    stroke="#1e293b"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={chart.padL - 6}
                    y={y + 3}
                    textAnchor="end"
                    className="fill-slate-500 text-[9px] font-mono"
                  >
                    {fmtUsd(chart.maxPrice * frac)}
                  </text>
                </g>
              );
            })}

            {/* Volume bars */}
            {points.map((p, idx) => {
              const barH = (p.sales_volume / chart.maxVol) * (chart.innerH * 0.25);
              return (
                <rect
                  key={p.month}
                  x={chart.xAt(idx) - 3}
                  y={chart.padT + chart.innerH - barH}
                  width={6}
                  height={barH}
                  rx={1}
                  className="fill-purple-500/35"
                />
              );
            })}

            {/* Lines */}
            {show98 && chart.path98 ? (
              <path
                d={chart.path98}
                fill="none"
                stroke="#10b981"
                strokeWidth={2}
              />
            ) : null}
            {showRaw && chart.pathRaw ? (
              <path
                d={chart.pathRaw}
                fill="none"
                stroke="#38bdf8"
                strokeWidth={2}
              />
            ) : null}

            {/* Interactive hover targets */}
            {points.map((p, idx) => (
              <g
                key={p.month}
                onMouseEnter={() => setHoverIdx(idx)}
                className="cursor-crosshair"
              >
                <rect
                  x={chart.xAt(idx) - 8}
                  y={chart.padT}
                  width={16}
                  height={chart.innerH}
                  fill="transparent"
                />
                {show98 && p.avg_98_price !== null ? (
                  <circle
                    cx={chart.xAt(idx)}
                    cy={chart.yAt(p.avg_98_price)}
                    r={hoverIdx === idx ? 4 : 2}
                    className="fill-emerald-400"
                  />
                ) : null}
                {showRaw && p.avg_raw_price !== null ? (
                  <circle
                    cx={chart.xAt(idx)}
                    cy={chart.yAt(p.avg_raw_price)}
                    r={hoverIdx === idx ? 4 : 2}
                    className="fill-sky-400"
                  />
                ) : null}
              </g>
            ))}

            {/* X-axis start/end labels */}
            <text
              x={chart.padL}
              y={chart.height - 6}
              className="fill-slate-500 text-[9px] font-mono"
            >
              {points[0]?.month}
            </text>
            <text
              x={chart.padL + chart.innerW}
              y={chart.height - 6}
              textAnchor="end"
              className="fill-slate-500 text-[9px] font-mono"
            >
              {points[points.length - 1]?.month}
            </text>
          </svg>

          {hoverIdx !== null && points[hoverIdx] ? (
            <div className="mt-1 flex flex-wrap items-center gap-4 rounded-md border border-slate-800 bg-[#07080B] px-3 py-1.5 text-[11px] font-mono">
              <span className="text-slate-300 font-bold">{points[hoverIdx].month}</span>
              <span className="text-emerald-400">
                9.8: {fmtUsd(points[hoverIdx].avg_98_price)}
              </span>
              <span className="text-sky-400">
                Raw: {fmtUsd(points[hoverIdx].avg_raw_price)}
              </span>
              <span className="text-purple-300">
                Vol: {points[hoverIdx].sales_volume}
              </span>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
