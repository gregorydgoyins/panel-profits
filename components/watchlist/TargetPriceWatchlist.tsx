"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { Bell, CheckCircle2, Trash2 } from "lucide-react";

interface WatchlistDbRow {
  id: string;
  issue_id: string;
  target_grade: string;
  target_max_price_usd: number;
  alert_enabled: boolean;
  created_at_utc: string;
}

interface Mv5PriceRow {
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number;
  era_name: string;
  edition_scope: string;
  avg_cgc_98_price: number | null;
  avg_raw_price: number | null;
  latest_sale_price: number | null;
}

function fmtUsd(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export function TargetPriceWatchlist({ userId }: { userId: string }) {
  const [rows, setRows] = useState<(WatchlistDbRow & { mv?: Mv5PriceRow })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const { data: wl } = await supabase
        .from("user_issue_watchlists")
        .select("id, issue_id, target_grade, target_max_price_usd, alert_enabled, created_at_utc")
        .eq("user_id", userId)
        .order("created_at_utc", { ascending: false });

      if (!active) return;
      const items = (wl as WatchlistDbRow[]) || [];
      if (items.length === 0) {
        setRows([]);
        setLoading(false);
        return;
      }

      const ids = Array.from(new Set(items.map((i) => i.issue_id)));
      const { data: mvData } = await supabase
        .from("panel_profits_scarcity_roi_mv5")
        .select(
          "issue_id, series, issue_number, publication_year, era_name, edition_scope, avg_cgc_98_price, avg_raw_price, latest_sale_price"
        )
        .in("issue_id", ids);

      if (!active) return;
      const mvMap = new Map<string, Mv5PriceRow>();
      for (const m of (mvData as Mv5PriceRow[]) || []) {
        mvMap.set(m.issue_id, m);
      }

      setRows(items.map((it) => ({ ...it, mv: mvMap.get(it.issue_id) })));
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, [userId]);

  async function removeAlert(id: string) {
    await supabase.from("user_issue_watchlists").delete().eq("id", id);
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="mb-8 rounded-xl border border-slate-800 bg-[#0B0E14] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
          <Bell className="h-4 w-4" />
          <span>Target Buy Price Alerts ({rows.length})</span>
        </div>
        <Link
          href="/screeners"
          className="text-xs font-semibold text-cyan-300 hover:underline"
        >
          Browse Supply Screeners &rarr;
        </Link>
      </div>

      {loading ? (
        <div className="text-xs text-slate-400 animate-pulse py-4">
          Checking live MV5 market prices against your targets...
        </div>
      ) : rows.length === 0 ? (
        <p className="text-xs text-slate-400">
          No target buy alerts saved yet. Open any issue&apos;s Supply Tear Sheet and click{" "}
          <span className="text-cyan-300 font-semibold">Track Target Price</span>.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 bg-[#111622] text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-3 py-2.5">Issue</th>
                <th className="px-3 py-2.5">Target Grade</th>
                <th className="px-3 py-2.5 text-right">Target Max</th>
                <th className="px-3 py-2.5 text-right">Live Market</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rows.map((r) => {
                const is98 = r.target_grade.toUpperCase().includes("9.8");
                const livePrice = is98
                  ? r.mv?.avg_cgc_98_price ?? r.mv?.latest_sale_price ?? null
                  : r.mv?.avg_raw_price ?? r.mv?.latest_sale_price ?? null;
                const triggered =
                  livePrice !== null && livePrice <= r.target_max_price_usd;

                return (
                  <tr
                    key={r.id}
                    className={
                      triggered
                        ? "bg-emerald-950/30 hover:bg-emerald-950/45"
                        : "hover:bg-slate-800/40"
                    }
                  >
                    <td className="px-3 py-2.5 font-semibold text-white">
                      <Link href={`/comics/${r.issue_id}`} className="hover:text-cyan-300">
                        {r.mv
                          ? `${r.mv.series} #${r.mv.issue_number} (${r.mv.publication_year})`
                          : `Issue ${r.issue_id}`}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-cyan-300">{r.target_grade}</td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-200">
                      {fmtUsd(r.target_max_price_usd)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-slate-200">
                      {fmtUsd(livePrice)}
                    </td>
                    <td className="px-3 py-2.5">
                      {triggered ? (
                        <span className="inline-flex items-center gap-1 rounded border border-emerald-500/50 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          BUY SIGNAL TRIGGERED
                        </span>
                      ) : (
                        <span className="text-[10px] uppercase text-slate-400">Monitoring</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeAlert(r.id)}
                        className="text-slate-500 hover:text-rose-400"
                        aria-label="Remove alert"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
