import { redirect } from "next/navigation";
import { getCurrentUser, getWatchlistItems } from "@/lib/account/queries";
import { WatchlistManager } from "@/components/watchlist/watchlist-manager";
import { TargetPriceWatchlist } from "@/components/watchlist/TargetPriceWatchlist";
import { PushAlertsToggle } from "@/components/watchlist/PushAlertsToggle";
import { OfflineVaultSync } from "@/components/offline/OfflineVaultSync";
import type { OfflineVaultEntry } from "@/lib/offline/vault-cache";
import { batchLookupMv5Supply } from "@/lib/supply/mv5-helpers";

export const metadata = {
  title: "Watchlist | Panel Profits",
  description: "Monitor market pricing, secondary market updates, and historical benchmarks for your favorite comic targets.",
};

export default async function WatchlistPage({
  searchParams,
}: {
  searchParams: Promise<{ cursor?: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in?returnTo=/watchlist");
  }

  const params = await searchParams;
  const result = await getWatchlistItems({
    cursor: params.cursor || null,
    limit: 24,
  });

  const v5SupplyMap = await batchLookupMv5Supply(
    result.items.map((item) => ({
      key: item.id,
      id: item.comic_id,
      series: item.ppcf?.series_name || item.comic?.series || null,
      issueNumber: item.ppcf?.issue_number || item.comic?.issue_number || null,
    }))
  );

  const offlineEntries: OfflineVaultEntry[] = result.items.map((item) => {
    const supply = v5SupplyMap[item.id];
    const fmvUsd =
      supply?.avg98Price ??
      item.comic?.baseline_grade_9_8_value ??
      item.comic?.pp_grade_9_8_price ??
      item.comic?.comicbase_price ??
      null;
    return {
      id: item.id,
      comicId: item.comic_id,
      series: item.ppcf?.series_name || item.comic?.series || item.comic?.title || "Unknown Series",
      issueNumber: item.ppcf?.issue_number || item.comic?.issue_number || "—",
      fmvUsd,
      targetUsd: supply?.maxSafeRawBuy ?? null,
    };
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-light tracking-wide text-slate-100">
          Personal Watchlist
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Real-time market monitoring for priority issues across the 3.48M catalog.
        </p>
      </div>

      <PushAlertsToggle />
      <OfflineVaultSync scope="watchlist" userId={user.id} entries={offlineEntries} />

      <TargetPriceWatchlist userId={user.id} />

      <WatchlistManager
        items={result.items}
        nextCursor={result.nextCursor}
        hasMore={result.hasMore}
        totalCount={result.totalCount}
        v5SupplyMap={v5SupplyMap}
      />
    </main>
  );
}
