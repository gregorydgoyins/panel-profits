import Link from "next/link";
import { ArrowUpRight, BookOpen, CircleUserRound, Radar, ShieldCheck, TrendingUp, DollarSign, Briefcase, Swords, Users } from "lucide-react";
import { Profile } from "@/lib/account/types";
import { PlayerFirmContext } from "@/lib/game/player-state";
import { SignOutButton } from "@/components/shell/sign-out-button";

const usd = (value: number | null) => value == null ? "—" : `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
const shortDate = (value: string | null) => value ? new Date(value).toLocaleDateString() : "—";
const clientSegmentLabel = (segment: string | null) => {
  switch (segment) {
    case "institutional": return "Institutional";
    case "sovereign": return "Sovereign";
    case "pension": return "Pension";
    case "endowment": return "Endowment";
    case "hedge_fund": return "Hedge Fund";
    case "family_office": return "Family Office";
    case "retail_vip": return "Retail VIP";
    case "strategic": return "Strategic";
    case "network": return "Network";
    case "shadow": return "Shadow";
    case "family_office_vhnw": return "Family Office / VHNW";
    case "hnw": return "HNW Private";
    case "wealthy_private": return "Wealthy Private";
    default: return "Unclassified";
  }
};

export function GameShell({ profile, firmContext }: { profile: Profile; firmContext: PlayerFirmContext }) {
  const cards = [
    {
      icon: Briefcase,
      label: "Institutional Desk",
      value: firmContext.firmName ?? "Unassigned",
      subtitle: `${firmContext.roleTitle ?? "No career on file"} · Level ${firmContext.careerLevel ?? "—"}`,
      copy: `${firmContext.deskType ?? "No desk"} assignment active with authorized execution authority.`,
    },
    {
      icon: DollarSign,
      label: "Capital & Liquid Reserves",
      value: usd(firmContext.cashUsd),
      subtitle: `Total AUM: ${usd(firmContext.totalAumUsd)}`,
      copy: `Liquid balance plus marked positions. Every position is represented as individual units with a recorded cost basis.`,
    },
    {
      icon: TrendingUp,
      label: "Portfolio PnL / Yield",
      value: firmContext.totalPnlUsd == null ? "Unavailable" : `${firmContext.totalPnlUsd >= 0 ? "+" : ""}${usd(firmContext.totalPnlUsd)}`,
      subtitle: `${firmContext.positions.length} Active Sovereign Positions`,
      copy: `Real-time yield tracked against clean historical reference benchmarks.`,
    },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:py-12">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-800 pb-7 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <p className="text-[10px] uppercase font-mono tracking-[0.28em] text-cyan-300">
              Player Command & Equity Operations
            </p>
          </div>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-slate-100 tracking-tight">
            Terminal Ready, {profile.display_name || "Operator"}.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
            Assigned to <span className="text-cyan-300 font-semibold">{firmContext.firmName ?? "an unassigned desk"}</span>. Your active portfolio positions and market execution desk are synchronized.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <Link
            href="/account"
            className="flex items-center gap-2 rounded border border-slate-700 bg-slate-800/40 px-3 py-2 text-slate-300 hover:border-cyan-300 hover:text-cyan-200 transition-colors"
          >
            <CircleUserRound className="h-4 w-4" /> Account
          </Link>
          <SignOutButton />
        </div>
      </div>

      {/* Institutional Overview Cards */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {cards.map(({ icon: Icon, label, value, subtitle, copy }) => (
          <section key={label} className="border border-slate-800 bg-[#0d1118] p-5 rounded-lg">
            <div className="flex items-center justify-between">
              <Icon className="h-5 w-5 text-cyan-400" />
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Live</span>
            </div>
            <p className="mt-5 text-[10px] uppercase tracking-[0.22em] text-slate-500 font-mono">{label}</p>
            <p className="mt-1 text-xl font-bold text-slate-100">{value}</p>
            {subtitle && (
              <p className="mt-1 text-xs font-mono text-cyan-300/90">{subtitle}</p>
            )}
            <p className="mt-3 text-xs leading-5 text-slate-400 border-t border-slate-800/60 pt-3">{copy}</p>
          </section>
        ))}
      </div>

      {/* Active Portfolio Holdings Table */}
      <section className="mt-6 border border-slate-800 bg-[#0d1118] p-6 rounded-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <h2 className="text-base font-semibold text-slate-100">Active Sovereign Positions</h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Constitutional and investment-tier instruments allocated to your trading book.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/battle"
              className="inline-flex items-center gap-1.5 rounded border border-red-500/40 bg-red-950/40 px-3 py-1.5 text-xs font-semibold text-red-200 hover:border-red-400 hover:bg-red-900/50 transition-colors"
            >
              <Swords className="h-3 w-3 text-red-400" />
              Battle Arena
            </Link>
            <Link
              href="/market"
              className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800/50 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400 transition-colors"
            >
              Market Desk <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800/80 text-[10px] uppercase text-slate-500 tracking-wider">
                <th className="pb-3 font-normal">Instrument / Series</th>
                <th className="pb-3 font-normal">Grade</th>
                <th className="pb-3 font-normal">Units</th>
                <th className="pb-3 font-normal">Entry Basis</th>
                <th className="pb-3 font-normal">Current FMV</th>
                <th className="pb-3 font-normal">Market Value</th>
                <th className="pb-3 font-normal text-right">PnL (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {firmContext.positions.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No positions on file for this account yet.
                  </td>
                </tr>
              )}
              {firmContext.positions.map((pos) => (
                <tr key={pos.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-3 font-sans font-medium text-slate-200">
                    <Link href={`/assets/${pos.instrumentId}`} className="hover:text-cyan-300 transition-colors">
                      {pos.series} {pos.issueNumber ? `#${pos.issueNumber}` : ""}
                    </Link>
                  </td>
                  <td className="py-3 text-cyan-300 font-semibold">{pos.grade}</td>
                  <td className="py-3 text-slate-300">{pos.quantity}</td>
                  <td className="py-3 text-slate-400">{usd(pos.entryPriceUsd)} <span className="text-[10px] text-slate-600">+ {usd(pos.entryFeeUsd)} fee</span></td>
                  <td className="py-3 text-emerald-300 font-semibold">{usd(pos.currentFmvUsd)}<span className="block text-[9px] font-normal text-slate-600">{shortDate(pos.priceAsOf)}</span></td>
                  <td className="py-3 text-slate-100 font-bold">{usd(pos.totalMarketValue)}</td>
                  <td className={`py-3 text-right font-bold ${pos.unrealizedPnlUsd == null ? "text-slate-500" : pos.unrealizedPnlUsd >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {pos.unrealizedPnlUsd == null || pos.unrealizedPnlPercent == null
                      ? "Not tracked"
                      : `${pos.unrealizedPnlUsd >= 0 ? "+" : ""}${usd(pos.unrealizedPnlUsd)} (${pos.unrealizedPnlPercent >= 0 ? "+" : ""}${pos.unrealizedPnlPercent}%)`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Player-owned client coverage book */}
      <section className="mt-6 border border-slate-800 bg-[#0d1118] p-6 rounded-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-violet-300" />
              <h2 className="text-base font-semibold text-slate-100">{firmContext.firmName ?? "Firm"} Client Coverage Book</h2>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Your assigned simulated client mandates. Shared Arnveld records remain unchanged.
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
            {firmContext.clientBook.length} active mandates
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {firmContext.clientBook.map((client) => (
            <article key={client.id} className="rounded border border-slate-800/80 bg-slate-950/30 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-100">{client.clientName}</p>
                  <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-violet-300">
                    Priority {client.priority} · {client.reviewCadence} review
                  </p>
                  <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-cyan-300">
                    {clientSegmentLabel(client.clientSegment)}
                  </p>
                  {client.clientBehaviorArchetype && (
                    <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-amber-300">
                      {client.clientBehaviorArchetype.replaceAll("_", " ")}
                    </p>
                  )}
                </div>
                <span className="rounded border border-violet-400/30 px-2 py-1 text-[10px] font-mono text-violet-200">
                  {client.coverageRole.replaceAll("_", " ")}
                </span>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-300">{client.mandate}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-800/60 pt-3 text-[10px] font-mono text-slate-500">
                <span>Mandate limit <b className="text-slate-300">{usd(client.mandateLimitUsd)}</b></span>
                <span>Commission <b className="text-emerald-300">{usd(client.commissionEarnedUsd)}</b></span>
                <span>Trades <b className="text-slate-300">{client.tradesCompleted}</b></span>
                <span>Calls <b className="text-slate-300">{client.callsCompleted}</b></span>
                <span>Last contact <b className="text-slate-300">{shortDate(client.lastContactAt)}</b></span>
                <span>Next review <b className="text-slate-300">{shortDate(client.nextReviewAt)}</b></span>
              </div>
              {client.notes && <p className="mt-2 text-[11px] leading-5 text-slate-500">{client.notes}</p>}
            </article>
          ))}
          {firmContext.clientBook.length === 0 && (
            <p className="py-4 text-sm text-slate-500">No client mandates assigned yet.</p>
          )}
        </div>
      </section>

      {/* Client asset allocations */}
      <section className="mt-6 border border-slate-800 bg-[#0d1118] p-6 rounded-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Client Asset Allocations</h2>
            <p className="mt-1 text-xs text-slate-400">Granular catalog-linked positions inside the assigned mandates. AUM is capacity; these are the current tracked assets.</p>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{firmContext.clientPositions.length} positions</span>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {firmContext.clientBook.map((client) => {
            const positions = firmContext.clientPositions.filter((position) => position.clientId === client.clientId);
            return (
              <article key={client.id} className="rounded border border-slate-800/80 bg-slate-950/30 p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-slate-100">{client.clientName}</h3>
                  <span className="text-[10px] font-mono text-violet-300">{positions.length} assets</span>
                </div>
                <div className="mt-3 space-y-2">
                  {positions.map((position) => (
                    <div key={position.id} className="border-b border-slate-800/50 pb-2 text-[11px]">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-200">{position.series} {position.issueNumber ? `#${position.issueNumber}` : ""}</span>
                        <span className="font-mono text-emerald-300">{usd(position.marketValueUsd)}</span>
                      </div>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-slate-500">
                        <span>{position.quantity} units</span><span>{position.grade}</span><span>{position.targetWeightPct}% target</span><span>basis {usd(position.entryPriceUsd)}</span>
                      </div>
                      {position.rationale && <p className="mt-1 leading-4 text-slate-600">{position.rationale}</p>}
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Granular execution and relationship activity */}
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="border border-slate-800 bg-[#0d1118] p-6 rounded-lg">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">Trade Ledger</h2>
              <p className="mt-1 text-xs text-slate-400">Individual executions, not synthetic block placeholders.</p>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{firmContext.trades.length} executions</span>
          </div>
          <div className="mt-3 space-y-2">
            {firmContext.trades.slice(0, 8).map((trade) => (
              <div key={trade.id} className="flex items-center justify-between gap-3 border-b border-slate-800/50 pb-2 text-xs">
                <div>
                  <span className={trade.side === "BUY" ? "text-emerald-300" : "text-rose-300"}>{trade.side}</span>
                  <span className="ml-2 text-slate-300">{trade.quantity} × {usd(trade.executionPriceUsd)}</span>
                  <span className="ml-2 text-slate-600">{shortDate(trade.executedAt)}</span>
                </div>
                <span className="font-mono text-amber-300">fee {usd(trade.commissionUsd)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="border border-slate-800 bg-[#0d1118] p-6 rounded-lg">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-100">Broker Diary</h2>
              <p className="mt-1 text-xs text-slate-400">Client calls, executable quotes, thesis notes, and follow-up commitments.</p>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">{firmContext.clientActivity.length} logged</span>
          </div>
          <div className="mt-3 space-y-3">
            {firmContext.clientActivity.map((activity) => (
              <div key={activity.id} className="border-b border-slate-800/50 pb-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-violet-300">{activity.activityType.replaceAll("_", " ")}</span>
                  <span className="text-[10px] text-slate-600">{shortDate(activity.occurredAt)}</span>
                </div>
                <p className="mt-1 text-xs text-slate-200">{activity.subject}</p>
                <p className="mt-1 text-[11px] leading-5 text-slate-500">{activity.outcome}</p>
                {activity.quotedPriceUsd != null && (
                  <p className="mt-2 text-[11px] font-mono text-amber-300">
                    Quote: {usd(activity.quotedPriceUsd)} {activity.quotedGrade ? `· ${activity.quotedGrade}` : ""}
                  </p>
                )}
                {activity.thesis && <p className="mt-2 text-[11px] leading-5 text-slate-300"><span className="text-cyan-300">Thesis:</span> {activity.thesis}</p>}
                {activity.talkingPoints && <p className="mt-2 text-[11px] leading-5 text-slate-500"><span className="text-violet-300">Talking points:</span> {activity.talkingPoints}</p>}
                {activity.nextActionAt && <p className="mt-2 text-[10px] font-mono text-slate-600">Next action {shortDate(activity.nextActionAt)}</p>}
              </div>
            ))}
          </div>
        </section>
      </section>

      {/* Primary Workspace Navigation */}
      <section className="mt-6 border border-slate-800 bg-[#0d1118] p-6 sm:p-8 rounded-lg">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div>
            <p className="text-[10px] uppercase font-mono tracking-[0.22em] text-cyan-400">Execution Ops</p>
            <h2 className="mt-3 text-2xl font-bold text-slate-100">Expand Your Holdings & Catalog Intelligence</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
              Conduct forensic valuation research across 64,000+ certified issues in the Master Catalog, deploy orders on the CE70 desk, or manage your personal vault.
            </p>
          </div>
          <Link
            href="/comics"
            className="flex shrink-0 items-center gap-2 rounded bg-cyan-500/10 border border-cyan-400/60 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 transition-colors"
          >
            Open Catalog <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/collection"
            className="flex items-center gap-3 border border-slate-800 p-4 rounded text-sm text-slate-200 hover:border-cyan-300 hover:bg-slate-800/30 transition-colors"
          >
            <BookOpen className="h-4 w-4 text-cyan-300" /> Review collection & private vault
          </Link>
          <Link
            href="/watchlist"
            className="flex items-center gap-3 border border-slate-800 p-4 rounded text-sm text-slate-200 hover:border-cyan-300 hover:bg-slate-800/30 transition-colors"
          >
            <Radar className="h-4 w-4 text-cyan-300" /> Review active target watchlist
          </Link>
        </div>
      </section>
    </main>
  );
}
