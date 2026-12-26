import Link from "next/link";
import { ArrowDown, Bookmark, Radar, ShieldCheck } from "lucide-react";

interface MobileQuickVerdictBarProps {
  title: string;
  issueNumber: string;
  year?: number | null;
  ticker?: string | null;
  displayGrade: string;
  displayPriceUsd: number | null;
  rawPriceUsd: number | null;
  cgc98PriceUsd: number | null;
  verdictLabel: string;
  verdictBadgeClass: string;
  actionSummary?: string | null;
}

function fmtUsd(val: number | null | undefined): string {
  if (val == null || !Number.isFinite(val) || val <= 0) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: val >= 1000 ? 0 : 2,
  });
}

/**
 * Compact mobile-only (< md) quick-verdict summary card rendered at the top of
 * /comics/[id] so collectors on a show floor see verified FMV, Raw price,
 * Max Safe Buy threshold, and 1-tap shortcuts without scrolling past desktop panels.
 */
export function MobileQuickVerdictBar({
  title,
  issueNumber,
  year,
  ticker,
  displayGrade,
  displayPriceUsd,
  rawPriceUsd,
  cgc98PriceUsd,
  verdictLabel,
  verdictBadgeClass,
  actionSummary,
}: MobileQuickVerdictBarProps) {
  const maxSafeRawBuy =
    cgc98PriceUsd != null && cgc98PriceUsd > 90
      ? Math.max(0, cgc98PriceUsd * 0.5 - 45)
      : null;

  const anchorLabel = cgc98PriceUsd && cgc98PriceUsd > 0 ? "CGC 9.8 FMV" : `${displayGrade} FMV`;
  const anchorVal = cgc98PriceUsd && cgc98PriceUsd > 0 ? cgc98PriceUsd : displayPriceUsd;

  return (
    <section
      aria-label="Mobile quick valuation summary"
      className="md:hidden rounded-xl border border-slate-800 bg-[#0A0F1A] p-3.5 shadow-lg space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-400">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {ticker ? `$${ticker.replace(/^\$/, "")}` : "CBSE VERIFIED"}
              {year ? ` · ${year}` : ""}
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm font-bold text-white">
            {title} #{issueNumber}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-md border px-2 py-1 text-[10px] font-mono font-bold uppercase tracking-wider ${verdictBadgeClass}`}
        >
          {verdictLabel}
        </span>
      </div>

      {/* 3-Up Verified Pricing Strip */}
      <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
        <div className="rounded-lg border border-slate-800/90 bg-[#0E1524] p-2.5">
          <div className="text-[9px] uppercase tracking-wider text-slate-400 truncate">
            {anchorLabel}
          </div>
          <div className="mt-0.5 text-sm font-bold text-cyan-200">{fmtUsd(anchorVal)}</div>
        </div>
        <div className="rounded-lg border border-slate-800/90 bg-[#0E1524] p-2.5">
          <div className="text-[9px] uppercase tracking-wider text-slate-400">Raw FMV</div>
          <div className="mt-0.5 text-sm font-bold text-slate-100">{fmtUsd(rawPriceUsd)}</div>
        </div>
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2.5">
          <div className="text-[9px] uppercase tracking-wider text-emerald-300 truncate">
            Max Safe Buy
          </div>
          <div className="mt-0.5 text-sm font-bold text-emerald-300">
            {fmtUsd(maxSafeRawBuy)}
          </div>
        </div>
      </div>

      {actionSummary && (
        <p className="text-[11px] leading-relaxed text-slate-300 line-clamp-2">
          {actionSummary}
        </p>
      )}

      {/* 1-Tap Show-Floor Shortcuts */}
      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <a
          href="#supply-tear-sheet"
          className="flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-2 text-[11px] font-semibold text-emerald-200 active:bg-emerald-950/70"
        >
          <ArrowDown className="h-3.5 w-3.5 shrink-0" />
          <span>Tear Sheet</span>
        </a>
        <Link
          href="/bin-radar"
          className="flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-slate-700/90 bg-[#0E1524] px-2 text-[11px] font-semibold text-slate-200 active:bg-slate-800"
        >
          <Radar className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span>Bin Radar</span>
        </Link>
        <Link
          href="/watchlist"
          className="flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-slate-700/90 bg-[#0E1524] px-2 text-[11px] font-semibold text-slate-200 active:bg-slate-800"
        >
          <Bookmark className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>Watchlist</span>
        </Link>
      </div>
    </section>
  );
}
