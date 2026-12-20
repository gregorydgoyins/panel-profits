"use client";

import * as React from "react";
import { BarChart3, ChevronDown, ShieldCheck } from "lucide-react";
import { TradingViewChart } from "@/components/charts/tradingview-chart";
import { resolveMarketPricing } from "@/lib/pricing/market-pricing-resolver";
import { simpleMovingAverage } from "@/lib/comics/chart-model";
import { splitKey } from "@/lib/news/catalyst";

interface NewsMarketChartProps {
  title: string;
  ticker: string;
}

/**
 * Expandable technical panel for a news-linked book. The chart is deliberately
 * evidence-gated: it only appears when nine or more distinct dated observations
 * exist for the matched issue. This prevents a single guide value becoming a
 * misleading trend line.
 */
export function NewsMarketChart({ title, ticker }: NewsMarketChartProps) {
  const { series, issue } = splitKey(title);
  const pricing = React.useMemo(() => resolveMarketPricing(series, issue, 0), [series, issue]);
  const candles = pricing.tradingViewCandles;

  if (candles.length < 9) {
    return (
      <div className="mt-2 flex items-center gap-2 rounded border border-slate-800/80 bg-[#090D16] px-2.5 py-2 text-[10px] font-mono text-slate-500">
        <BarChart3 className="h-3 w-3 shrink-0 text-slate-600" />
        Chart held: {candles.length}/9 dated observations; candlesticks and 9D SMA require a longer observed series.
      </div>
    );
  }

  const points = candles.map((c) => [Date.parse(`${c.time}T00:00:00Z`), c.close] as [number, number]);
  const sma9 = simpleMovingAverage(points, 9).map(([time, value]) => ({
    time: new Date(time).toISOString().slice(0, 10),
    value,
  }));
  const first = candles[0]?.close ?? 0;
  const last = candles.at(-1)?.close ?? 0;
  const delta = first > 0 ? ((last - first) / first) * 100 : 0;

  return (
    <details className="mt-3 overflow-hidden rounded-lg border border-cyan-500/20 bg-[#070A11]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-[10px] font-mono uppercase tracking-wider text-cyan-300 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <BarChart3 className="h-3.5 w-3.5" />
          Candlesticks · volume · 9D SMA
        </span>
        <span className="flex items-center gap-2 text-slate-500">
          <ShieldCheck className="h-3 w-3 text-emerald-400" /> {candles.length} dated observations
          <ChevronDown className="h-3 w-3" />
        </span>
      </summary>
      <div className="border-t border-slate-800/80 p-2">
        <TradingViewChart
          ticker={ticker}
          series={pricing.series}
          issueNumber={pricing.issueNumber}
          currentPrice={last}
          deltaPercent={delta}
          areaData={pricing.tradingViewArea}
          candlestickData={candles}
          volumeData={pricing.tradingViewVolume}
          movingAverageData={sma9}
          pricecharting={pricing.pricecharting}
          cgcSales={pricing.cgcSales}
          height={300}
          dataLabel="OBSERVED MARKET DATA"
        />
        <p className="px-2 pb-1 text-[10px] leading-4 text-slate-500">
          9D SMA uses the last nine distinct observed UTC days for this issue. No missing days, grades, currencies, or prices are filled in.
        </p>
      </div>
    </details>
  );
}
