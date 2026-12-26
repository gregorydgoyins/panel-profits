"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, Radar, ScanBarcode, Search, ShieldAlert } from "lucide-react";
import { IssueCoverThumb } from "@/components/comics/IssueCoverThumb";
import { UpcCameraScanner } from "@/components/bin-radar/UpcCameraScanner";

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

export default function BinRadarPage() {
  const [query, setQuery] = useState("");
  const [preset, setPreset] = useState<PresetKey>("under25");
  const [rows, setRows] = useState<BinRadarRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          query: query.trim(),
          preset,
        });
        const resp = await fetch(`/api/supply/bin-radar?${params.toString()}`);
        const payload = (await resp.json().catch(() => ({}))) as {
          rows?: BinRadarRow[];
          error?: string;
        };
        if (!active) return;
        if (!resp.ok) {
          setError(payload.error || `HTTP ${resp.status}`);
        } else {
          setRows(payload.rows || []);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load Bin Radar");
        }
      }
      if (active) setLoading(false);
    }, 300);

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
    <main className="mx-auto max-w-3xl px-4 py-5 space-y-5">
      {scannerOpen && (
        <UpcCameraScanner
          onDetected={(upc) => {
            setScannerOpen(false);
            setQuery(upc);
          }}
          onClose={() => setScannerOpen(false)}
        />
      )}

      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
          <Radar className="h-4 w-4" />
          <span>Mobile Convention Tool</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Show &amp; Bin Radar
        </h1>
        <p className="text-xs text-slate-400">
          Instant back-issue bin pricing, UPC barcode lookup &amp; Max Safe Raw Buy thresholds (<span className="font-mono">9.8 FMV &times; 50% &minus; $45</span>).
        </p>
      </div>

      {/* Instant Search + Camera UPC Scanner */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search series or scan/enter UPC..."
            className="w-full min-h-[46px] rounded-xl border border-slate-700 bg-[#0D1017] pl-10 pr-4 py-3 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setScannerOpen(true)}
          aria-label="Scan comic UPC barcode with camera"
          className="flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl border border-emerald-500/60 bg-emerald-950/50 px-3.5 text-xs font-bold uppercase tracking-wider text-emerald-300 transition-colors hover:bg-emerald-900/60 active:bg-emerald-900"
        >
          <ScanBarcode className="h-4 w-4" />
          <span>Scan UPC</span>
        </button>
      </div>

      {/* Quick Preset Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible">
        {presets.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => {
              setQuery("");
              setPreset(p.key);
            }}
            className={`shrink-0 min-h-[40px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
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
              <div
                key={r.issue_id}
                className="block rounded-xl border border-slate-800 bg-[#0B0E14] p-4 hover:border-emerald-500/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <Link href={`/comics/${r.issue_id}#supply-tear-sheet`} className="shrink-0">
                    <IssueCoverThumb
                      coverUrl={r.cover_url}
                      series={r.series}
                      issueNumber={r.issue_number}
                      sizeClass="h-16 w-12"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <Link
                        href={`/comics/${r.issue_id}#supply-tear-sheet`}
                        className="truncate text-sm font-bold text-white hover:text-emerald-300 transition-colors"
                      >
                        {r.series} #{r.issue_number} ({r.publication_year})
                      </Link>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {r.equity_ticker && (
                          <Link
                            href={`/equity/${encodeURIComponent(r.equity_ticker)}`}
                            className="rounded border border-emerald-500/40 bg-emerald-950/50 px-1.5 py-0.5 text-[10px] font-mono font-bold text-emerald-300 hover:bg-emerald-950/80 transition-colors"
                          >
                            Trade Equity [{r.equity_ticker}] ↗
                          </Link>
                        )}
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-cyan-300">
                          {r.edition_scope}
                        </span>
                      </div>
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
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
