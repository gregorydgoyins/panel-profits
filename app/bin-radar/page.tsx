"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { BookOpen, Flame, Radar, Search, ShieldAlert } from "lucide-react";

type PresetKey = "under25" | "copper_newsstand" | "low_yield_modern";

interface BinRadarRow {
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  edition_scope: string;
  cover_url: string | null;
  avg_raw_price: number | null;
  avg_cgc_98_price: number | null;
  cgc_98_grade_yield_pct: number | null;
  net_98_grading_spread_usd: number | null;
}

function fmtUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export default function BinRadarPage() {
  const [query, setQuery] = useState("");
  const [preset, setPreset] = useState<PresetKey>("under25");
  const [rows, setRows] = useState<BinRadarRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      let q = supabase
        .from("panel_profits_scarcity_roi_mv5")
        .select(
          "issue_id, series, issue_number, publication_year, era_name, edition_scope, cover_url, avg_raw_price, avg_cgc_98_price, cgc_98_grade_yield_pct, net_98_grading_spread_usd"
        )
        .not("avg_cgc_98_price", "is", null)
        .order("net_98_grading_spread_usd", { ascending: false })
        .limit(30);

      const trimmed = query.trim();
      if (trimmed.length >= 2) {
        q = q.ilike("series", `%${trimmed}%`);
      } else if (preset === "under25") {
        q = q.lte("avg_raw_price", 25).gt("net_98_grading_spread_usd", 0);
      } else if (preset === "copper_newsstand") {
        q = q.eq("era_name", "Copper").eq("edition_scope", "NEWSSTAND");
      } else if (preset === "low_yield_modern") {
        q = q.eq("era_name", "Modern").lte("cgc_98_grade_yield_pct", 35);
      }

      const { data, error: qErr } = await q;
      if (!active) return;
      if (qErr) {
        setError(qErr.message);
      } else {
        setRows((data as BinRadarRow[]) || []);
      }
      setLoading(false);
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, preset]);

  const presets: { key: PresetKey; label: string }[] = [
    { key: "under25", label: "Under $25 Raw Flips" },
    { key: "copper_newsstand", label: "Copper Newsstand Hunts" },
    { key: "low_yield_modern", label: "Low-Yield Modern Sleepers" },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-5 space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
          <Radar className="h-4 w-4" />
          <span>Mobile Convention Tool</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Show &amp; Bin Radar
        </h1>
        <p className="text-xs text-slate-400">
          Instant back-issue bin pricing &amp; Max Safe Raw Buy thresholds (<span className="font-mono">9.8 FMV &times; 50% &minus; $45</span>).
        </p>
      </div>

      {/* Instant Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search series (e.g. Amazing Spider-Man, Spawn, X-Men)..."
          className="w-full rounded-xl border border-slate-700 bg-[#0D1017] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      {/* Quick Preset Chips */}
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => {
              setQuery("");
              setPreset(p.key);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              query.trim().length < 2 && preset === p.key
                ? "border-emerald-500/60 bg-emerald-950/50 text-emerald-300"
                : "border-slate-800 bg-[#0D1017] text-slate-300"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-200 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Mobile Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-xl border border-slate-800 bg-[#0D1017] animate-pulse" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0B0E14] p-8 text-center text-xs text-slate-400">
          No matching issues found. Try another series name or preset.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => {
            const safeMaxRaw =
              r.avg_cgc_98_price !== null
                ? Math.max(0, r.avg_cgc_98_price * 0.5 - 45)
                : null;
            return (
              <Link
                key={r.issue_id}
                href={`/comics/${r.issue_id}`}
                className="block rounded-xl border border-slate-800 bg-[#0B0E14] p-4 hover:border-emerald-500/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  {r.cover_url ? (
                    <img
                      src={r.cover_url}
                      alt={`${r.series} #${r.issue_number}`}
                      className="h-16 w-12 rounded border border-slate-700 object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded border border-slate-800 bg-[#121622]">
                      <BookOpen className="h-4 w-4 text-slate-600" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate text-sm font-bold text-white">
                        {r.series} #{r.issue_number} ({r.publication_year})
                      </h2>
                      <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-cyan-300">
                        {r.edition_scope}
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
                      <div className="rounded-md bg-[#0F131C] p-2 border border-emerald-500/30">
                        <div className="text-[10px] uppercase text-emerald-400 font-semibold">
                          Max Safe Raw
                        </div>
                        <div className="font-mono font-bold text-emerald-300">
                          {fmtUsd(safeMaxRaw)}
                        </div>
                      </div>
                      <div className="rounded-md bg-[#0F131C] p-2 border border-slate-800">
                        <div className="text-[10px] uppercase text-slate-400">Avg Raw</div>
                        <div className="font-mono font-semibold text-slate-200">
                          {fmtUsd(r.avg_raw_price)}
                        </div>
                      </div>
                      <div className="rounded-md bg-[#0F131C] p-2 border border-slate-800">
                        <div className="text-[10px] uppercase text-slate-400">Avg 9.8</div>
                        <div className="font-mono font-semibold text-white">
                          {fmtUsd(r.avg_cgc_98_price)}
                        </div>
                      </div>
                      <div className="rounded-md bg-[#0F131C] p-2 border border-slate-800">
                        <div className="text-[10px] uppercase text-slate-400 flex items-center gap-1">
                          <Flame className="h-3 w-3 text-amber-400" />
                          <span>9.8 Yield</span>
                        </div>
                        <div className="font-mono font-semibold text-amber-300">
                          {r.cgc_98_grade_yield_pct !== null
                            ? `${r.cgc_98_grade_yield_pct.toFixed(1)}%`
                            : "—"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
