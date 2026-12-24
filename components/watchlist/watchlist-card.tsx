"use client";

import { useState } from "react";
import Link from "next/link";
import { WatchlistItem } from "@/lib/account/types";
import type { Mv5SupplySnapshot } from "@/lib/supply/mv5-helpers";
import { resolveBaselinePrice } from "@/lib/pricing/baseline";
import { toggleWatchlistAction } from "@/lib/account/actions";
import { ComicCover } from "@/components/comics/comic-cover";
import { Button } from "@/components/ui/button";
import { formatIssueNumber } from "@/lib/comics/display";
import { Bookmark, ExternalLink, Loader2, Trash2 } from "lucide-react";

interface WatchlistCardProps {
  item: WatchlistItem;
  v5Supply?: Mv5SupplySnapshot | null;
}

export function WatchlistCard({ item, v5Supply }: WatchlistCardProps) {
  const [loading, setLoading] = useState(false);
  const [removed, setRemoved] = useState(false);

  const comic = item.comic;
  const ppcf = item.ppcf;
  const pricing = resolveBaselinePrice(comic || null);

  const series = ppcf?.series_name || comic?.series || "Unknown Series";
  const issueNumber = ppcf?.issue_number || comic?.issue_number || "";
  const issue = formatIssueNumber(issueNumber);
  const publisher = comic?.publisher || "Unknown Publisher";
  const year = comic?.publication_year;
  const variant = comic?.cover_variant || comic?.direct_or_variant;
  const detailHref = ppcf?.ppcf_id ? `/wiki/${ppcf.ppcf_id}` : `/comics/${item.comic_id}`;

  const dateAdded = item.created_at
    ? new Date(item.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "Recently";

  const handleRemove = async () => {
    setLoading(true);
    await toggleWatchlistAction(item.comic_id);
    setRemoved(true);
    setLoading(false);
  };

  if (removed) {
    return null;
  }

  return (
    <div className="group relative flex flex-col rounded-lg border border-cyan-500/40 bg-[#0C0E15] p-3.5 shadow-lg transition-all duration-200 hover:border-cyan-500 hover:shadow-cyan-500/10 research-rimlight-hover">
      <div className="flex gap-3.5">
        {/* Cover Image */}
        <Link
          href={detailHref}
          className="relative block h-36 w-24 shrink-0 overflow-hidden rounded border border-slate-800 bg-[#161822]"
        >
          <ComicCover
            coverUrl={ppcf?.cover_url || comic?.cover_url}
            storagePath={ppcf?.cover_storage_path || comic?.cover_storage_path}
            series={series}
            issueNumber={issueNumber}
            publisher={publisher}
            size="full"
            priority={false}
          />
        </Link>

        {/* Watchlist Metadata */}
        <div className="flex flex-1 flex-col justify-between overflow-hidden">
          <div>
            <div className="flex items-start justify-between gap-1">
              <Link
                href={detailHref}
                className="group-hover:text-cyan-400 transition-colors"
              >
                <h3 className="line-clamp-1 text-sm font-light text-slate-100">
                  {series} {issue}
                </h3>
              </Link>
              <button
                onClick={handleRemove}
                disabled={loading}
                className="text-slate-500 hover:text-rose-400 transition-colors p-1"
                title="Remove from watchlist"
              >
                {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </button>
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
              <span>{publisher}</span>
              {year && <span>• {year}</span>}
              {variant && (
                <span className="truncate max-w-[120px] text-slate-500">• {variant}</span>
              )}
            </div>

            <div className="mt-2 text-[10px] text-slate-500 flex items-center gap-1">
              <Bookmark className="h-3 w-3 text-cyan-400" />
              <span>Added: {dateAdded}</span>
            </div>

            {v5Supply && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                {v5Supply.scarcityTier && (
                  <span className="rounded border border-purple-500/40 bg-purple-950/50 px-1.5 py-0.5 font-bold text-purple-300">
                    {v5Supply.scarcityTier}
                  </span>
                )}
                {v5Supply.pool98 !== null && (
                  <span className="rounded border border-cyan-500/40 bg-cyan-950/40 px-1.5 py-0.5 text-cyan-300">
                    9.8 POOL {v5Supply.pool98.toLocaleString()}
                  </span>
                )}
                {v5Supply.roiPct !== null && (
                  <span className="rounded border border-emerald-500/40 bg-emerald-950/40 px-1.5 py-0.5 text-emerald-300">
                    ARB ROI {v5Supply.roiPct >= 0 ? "+" : ""}{v5Supply.roiPct.toFixed(0)}%
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Pricing Intelligence Dossier Display */}
          <div className="mt-2.5 border-t border-slate-800/80 pt-2 grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-[10px] uppercase text-slate-500 block">Current Baseline</span>
              <span className="text-emerald-400 font-light block">
                {pricing.formatted}
              </span>
              <span className="text-[9px] text-slate-500 block">
                {pricing.source}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase text-slate-500 block">ComicBase Ref</span>
              <span className="text-slate-300 font-light block">
                {comic?.comicbase_price !== null && comic?.comicbase_price !== undefined
                  ? `$${Number(comic.comicbase_price).toFixed(2)}`
                  : "N/A"}
              </span>
              <span className="text-[9px] text-slate-500 block">
                Raw Baseline
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-800/60 pt-2 text-xs">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRemove}
          disabled={loading}
          className="h-7 text-[11px] text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 px-2"
        >
          {loading ? "Removing..." : "Remove"}
        </Button>

        <div className="flex items-center gap-2">
          <Link
            href={`/comics/${encodeURIComponent(v5Supply?.issueId || item.comic_id)}#supply-tear-sheet`}
            className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 px-1"
          >
            Simulate Grading EV ↗
          </Link>
          <Link
            href={detailHref}
            className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 px-1"
          >
            Dossier <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
