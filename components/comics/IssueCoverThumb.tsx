"use client";

import React, { useState } from "react";
import { formatIssueNumber, formatSeriesIssue } from "@/lib/comics/display";

interface IssueCoverThumbProps {
  coverUrl?: string | null;
  series: string;
  issueNumber: string;
  sizeClass?: string;
}

export function IssueCoverThumb({
  coverUrl,
  series,
  issueNumber,
  sizeClass = "h-14 w-10",
}: IssueCoverThumbProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (coverUrl && !imgFailed) {
    return (
      <div className={`${sizeClass} shrink-0 overflow-hidden rounded border border-slate-700/80 bg-slate-900`}>
        <img
          src={coverUrl}
          alt={formatSeriesIssue(series, issueNumber)}
          className="h-full w-full object-cover"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  const initials = series
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <div
      className={`${sizeClass} shrink-0 overflow-hidden rounded border border-cyan-500/30 bg-gradient-to-b from-[#131926] to-[#080B12] relative flex flex-col items-center justify-between p-1 text-center select-none`}
      title={formatSeriesIssue(series, issueNumber)}
    >
      <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_0.75px,transparent_0.75px)] [background-size:6px_6px] opacity-15 pointer-events-none" />
      <span className="relative z-10 text-[7px] font-mono uppercase tracking-widest text-cyan-400/80 leading-none">
        CBSE
      </span>
      <span className="relative z-10 text-[10px] font-bold tracking-tight text-slate-200 leading-none">
        {initials || "PP"}
      </span>
      <span className="relative z-10 text-[8px] font-mono text-amber-300/90 leading-none truncate max-w-full">
        {formatIssueNumber(issueNumber) || "ISSUE"}
      </span>
    </div>
  );
}
