import Link from "next/link";
import type { PlayerPosition } from "@/lib/game/player-state";

function money(value: number | null) {
  return value == null ? "—" : `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function PlayerHoldingsTable({ positions, cashUsd }: { positions: PlayerPosition[]; cashUsd: number | null }) {
  if (positions.length === 0 && cashUsd == null) return null;

  const entryTotal = positions.reduce((sum, position) => sum + (position.entryPriceUsd || 0) * position.quantity + position.entryFeeUsd, 0);
  const marketTotal = positions.every((position) => position.totalMarketValue != null)
    ? positions.reduce((sum, position) => sum + (position.totalMarketValue || 0), 0)
    : null;
  const accountTotal = cashUsd == null || marketTotal == null ? null : cashUsd + marketTotal;

  return (
    <section className="mb-8 overflow-hidden rounded-xl border border-cyan-500/30 bg-[#0E1017] shadow-xl">
      <div className="border-b border-slate-800 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-cyan-400">Personal trading book</p>
            <h2 className="mt-2 text-xl font-light text-slate-100">Account positions</h2>
            <p className="mt-1 text-xs text-slate-400">Real player holdings attached to this account—not the public market registry.</p>
          </div>
            <div className="grid grid-cols-3 gap-6 text-right text-xs">
            <div><span className="block text-slate-500">Cash</span><span className="text-slate-200">{money(cashUsd)}</span></div>
            <div><span className="block text-slate-500">Entry basis</span><span className="text-slate-200">{money(entryTotal)}</span></div>
            <div><span className="block text-slate-500">Account value</span><span className="text-slate-200">{money(accountTotal)}</span></div>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-xs">
          <thead className="border-b border-slate-800 text-[10px] uppercase tracking-widest text-slate-500">
            <tr>
              <th className="px-5 py-3 font-normal">Instrument</th>
              <th className="px-5 py-3 font-normal">Type</th>
              <th className="px-5 py-3 font-normal">Grade</th>
              <th className="px-5 py-3 text-right font-normal">Qty</th>
              <th className="px-5 py-3 text-right font-normal">Entry</th>
              <th className="px-5 py-3 text-right font-normal">FMV</th>
              <th className="px-5 py-3 font-normal">Source</th>
            </tr>
          </thead>
          <tbody>
            {positions.map((position) => {
              const issueId = position.instrumentId
                ? position.instrumentId.replace(/^pc_/, "")
                : "";
              const label = `${position.series}${position.issueNumber ? ` #${position.issueNumber}` : ""}`;
              return (
              <tr key={position.id} className="border-b border-slate-900/80 last:border-0 hover:bg-white/[0.02]">
                <td className="px-5 py-3 text-slate-200">
                  {issueId ? (
                    <Link
                      href={`/comics/${encodeURIComponent(issueId)}`}
                      className="text-slate-100 hover:text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 transition-colors"
                    >
                      {label}
                    </Link>
                  ) : (
                    label
                  )}
                </td>
                <td className="px-5 py-3 uppercase tracking-widest text-cyan-400">{position.instrumentType}</td>
                <td className="px-5 py-3 text-slate-400">{position.grade}</td>
                <td className="px-5 py-3 text-right text-slate-300">{position.quantity}</td>
                <td className="px-5 py-3 text-right text-slate-300">{money(position.entryPriceUsd)}</td>
                <td className="px-5 py-3 text-right text-slate-300">{money(position.totalMarketValue)}</td>
                <td className="max-w-xs px-5 py-3 text-slate-500">{position.priceSource || "Unverified"}</td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
