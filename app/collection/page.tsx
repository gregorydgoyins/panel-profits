import { redirect } from "next/navigation";
import { getCurrentUser, getUserCollections, getCollectionItems, ensureDefaultCollection } from "@/lib/account/queries";
import { calculateHoldingsSummary } from "@/lib/account/calculations";
import { getDiaryEntries } from "@/lib/panel-profits/queries";
import { HoldingsSummaryBanner } from "@/components/collection/holdings-summary-banner";
import { CollectionManager } from "@/components/collection/collection-manager";
import { BrokerDiary, type DiaryEntry } from "@/components/account/broker-diary";
import { PlayerHoldingsTable } from "@/components/collection/player-holdings-table";
import { getPlayerFirmContext } from "@/lib/game/player-state";
import { batchLookupMv5Supply } from "@/lib/supply/mv5-helpers";
import { OfflineVaultSync } from "@/components/offline/OfflineVaultSync";
import type { OfflineVaultEntry } from "@/lib/offline/vault-cache";
import Link from "next/link";

export const metadata = {
  title: "Portfolio | Panel Profits",
  description: "Private portfolio ledger for cash, equity lots, non-equity assets, cost basis, fills, and sourced valuations.",
};

// Portfolio data is user-scoped. Never let Next cache an anonymous render and
// reuse it after a signed-in user navigates from the terminal.
export const dynamic = "force-dynamic";

const DIARY_ENTRY_TYPES = new Set<DiaryEntry["type"]>(["trade", "acquisition", "valuation_change", "whale_alert", "note"]);

function toDiaryEntry(row: { id: string; entry_type: string; title: string; body: string; occurred_at: string }): DiaryEntry {
  const type = DIARY_ENTRY_TYPES.has(row.entry_type as DiaryEntry["type"]) ? (row.entry_type as DiaryEntry["type"]) : "note";
  return {
    id: row.id,
    type,
    title: row.title,
    description: row.body,
    timestamp: new Date(row.occurred_at).toLocaleString(),
  };
}

export default async function CollectionPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; cursor?: string; q?: string; sort?: string }>;
}) {
  const authUser = await getCurrentUser();
  if (!authUser) redirect(`/sign-in?returnTo=${encodeURIComponent("/collection")}`);
  const user = authUser;
  const firmContext = await getPlayerFirmContext(user.id);

  const params = await searchParams;
  let collections = await getUserCollections();

  if (collections.length === 0) {
    const defaultCol = await ensureDefaultCollection(user.id);
    if (defaultCol) collections = [defaultCol];
  }

  const activeCollection = (params.id && collections.find((c) => c.id === params.id)) ||
    collections.find((c) => c.is_default) ||
    collections[0];

  if (!activeCollection) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <PlayerHoldingsTable positions={firmContext.positions} cashUsd={firmContext.cashUsd} />
        <div className="rounded-xl border border-slate-800 bg-[#0E1017] px-6 py-12 shadow-xl">
          <p className="text-xs uppercase tracking-[0.24em] text-cyan-400">Portfolio ready</p>
          <h1 className="mt-4 text-2xl font-light tracking-wide text-slate-100">Your collection is empty</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-400">
            Your private portfolio is connected, but no collection has been created for this account yet.
            Add a comic from the catalog to start tracking real holdings, grades, costs, and valuations.
          </p>
          <Link
            href="/comics"
            className="mt-8 inline-flex items-center rounded-md border border-cyan-500/60 bg-cyan-950/30 px-5 py-3 text-xs uppercase tracking-widest text-cyan-300 transition-colors hover:bg-cyan-900/40"
          >
            Open catalog
          </Link>
        </div>
      </main>
    );
  }

  // Fetch items for active collection
  const result = await getCollectionItems(activeCollection.id, {
    cursor: params.cursor || null,
    q: params.q || undefined,
    limit: 24,
  });

  // Fetch all items in active collection for complete summary calculation
  const allItemsResult = await getCollectionItems(activeCollection.id, {
    limit: 100, // covers up to full active collection sample
  });
  const summary = calculateHoldingsSummary(allItemsResult.items);

  // Real per-account diary entries (the same source backing /diary). No
  // institutional "whale" trade feed exists in this codebase, so nothing
  // is invented for that — this shows the account's own recorded entries,
  // and the diary component's built-in empty state covers the case where
  // there are none yet.
  const diaryRows = await getDiaryEntries(user.id);
  const diaryEntries = diaryRows.map(toDiaryEntry);

  const v5SupplyMap = await batchLookupMv5Supply([
    ...allItemsResult.items.map((item) => ({
      key: item.id,
      id: item.comic_id,
      series: item.ppcf?.series_name || item.comic?.series || null,
      issueNumber: item.ppcf?.issue_number || item.comic?.issue_number || null,
    })),
    ...firmContext.positions.map((pos) => ({
      key: `pos:${pos.id}`,
      id: pos.instrumentId ? pos.instrumentId.replace(/^pc_/, "") : null,
      series: pos.series,
      issueNumber: pos.issueNumber || null,
    })),
  ]);

  const offlineEntries: OfflineVaultEntry[] = allItemsResult.items.map((item) => {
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
      grade: item.grade,
      quantity: item.quantity,
      costUsd: item.acquisition_cost,
      fmvUsd,
    };
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Title & Quick Action Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-light tracking-wide text-slate-100">
            Personal Portfolio
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Your private book: cash, granular equity lots, non-equity assets, cost basis, fills, and sourced valuations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/portfolio-audit"
            className="rounded-lg border border-cyan-500/40 bg-cyan-950/35 px-3 py-1.5 text-xs font-mono text-cyan-300 hover:bg-cyan-900/40 transition-colors"
          >
            Scarcity Audit
          </Link>
          <Link
            href="/watchlist"
            className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 px-3 py-1.5 text-xs font-mono text-emerald-300 hover:bg-emerald-900/40 transition-colors"
          >
            Watchlist
          </Link>
          <Link
            href="/screeners"
            className="rounded-lg border border-amber-500/40 bg-amber-950/35 px-3 py-1.5 text-xs font-mono text-amber-300 hover:bg-amber-900/40 transition-colors"
          >
            Supply Screeners
          </Link>
        </div>
      </div>

      <OfflineVaultSync scope="collection" userId={user.id} entries={offlineEntries} />

      <PlayerHoldingsTable
        positions={firmContext.positions}
        cashUsd={firmContext.cashUsd}
        v5SupplyMap={v5SupplyMap}
      />

      {/* Financial Portfolio Summary Banner */}
      <HoldingsSummaryBanner
        summary={summary}
        totalItemsCount={result.totalCount}
      />

      {/* Collection Manager */}
      <CollectionManager
        collections={collections}
        activeCollection={activeCollection}
        items={result.items}
        nextCursor={result.nextCursor}
        hasMore={result.hasMore}
        totalCount={result.totalCount}
        v5SupplyMap={v5SupplyMap}
      />

      {/* Broker Diary (real account diary entries; no fabricated activity) */}
      <div className="mt-12">
        <BrokerDiary entries={diaryEntries} />
      </div>
    </main>
  );
}
