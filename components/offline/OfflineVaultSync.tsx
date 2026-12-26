"use client";

import * as React from "react";
import { CloudOff, HardDriveDownload, Search } from "lucide-react";
import {
  loadVaultSnapshot,
  saveVaultSnapshot,
  type OfflineVaultEntry,
  type StoredVaultSnapshot,
  type VaultScope,
} from "@/lib/offline/vault-cache";

interface OfflineVaultSyncProps {
  scope: VaultScope;
  userId: string;
  entries: OfflineVaultEntry[];
}

function fmtUsd(val: number | null | undefined): string {
  if (val == null || !Number.isFinite(val)) return "—";
  return val.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

export function OfflineVaultSync({ scope, userId, entries }: OfflineVaultSyncProps) {
  const [snapshot, setSnapshot] = React.useState<StoredVaultSnapshot | null>(null);
  const [isOffline, setIsOffline] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [filter, setFilter] = React.useState("");

  React.useEffect(() => {
    let active = true;

    const updateOnline = () => {
      setIsOffline(typeof navigator !== "undefined" && navigator.onLine === false);
    };
    updateOnline();

    window.addEventListener("online", updateOnline);
    window.addEventListener("offline", updateOnline);

    async function sync() {
      if (typeof navigator !== "undefined" && navigator.onLine && entries.length >= 0) {
        const saved = await saveVaultSnapshot(scope, userId, entries);
        if (active && saved) {
          setSnapshot(saved);
          return;
        }
      }
      const cached = await loadVaultSnapshot(scope, userId);
      if (active && cached) setSnapshot(cached);
    }

    sync();

    return () => {
      active = false;
      window.removeEventListener("online", updateOnline);
      window.removeEventListener("offline", updateOnline);
    };
  }, [scope, userId, entries]);

  const syncedLabel = snapshot
    ? new Date(snapshot.syncedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  const filteredEntries = React.useMemo(() => {
    const list = snapshot?.entries ?? entries;
    const q = filter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (e) =>
        e.series.toLowerCase().includes(q) ||
        e.issueNumber.toLowerCase().includes(q) ||
        (e.grade || "").toLowerCase().includes(q)
    );
  }, [snapshot, entries, filter]);

  return (
    <div className="mb-4 space-y-2">
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
          isOffline
            ? "border-amber-500/50 bg-amber-950/30 text-amber-200"
            : "border-slate-800 bg-[#0A0F1A] text-slate-300"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isOffline ? (
            <CloudOff className="h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <HardDriveDownload className="h-4 w-4 shrink-0 text-emerald-400" />
          )}
          <span className="truncate">
            {isOffline
              ? `Offline Show-Floor Mode · Reading cached ${scope} (${snapshot?.itemCount ?? 0} records)`
              : syncedLabel
                ? `Offline Vault Snapshot synced at ${syncedLabel} · ${snapshot?.itemCount ?? entries.length} ${scope === "collection" ? "holdings" : "targets"} cached on device`
                : `Syncing offline ${scope} snapshot to device...`}
          </span>
        </div>

        {(snapshot?.entries.length ?? 0) > 0 && (
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="min-h-[36px] shrink-0 rounded-lg border border-slate-700 bg-slate-900/80 px-3 text-[11px] font-semibold text-cyan-300 hover:border-cyan-500/60"
          >
            {drawerOpen ? "Hide Cached List" : "Quick Offline Lookup"}
          </button>
        )}
      </div>

      {(drawerOpen || isOffline) && (snapshot?.entries.length ?? 0) > 0 && (
        <div className="rounded-xl border border-slate-800 bg-[#080C15] p-3.5 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder={`Filter cached ${scope} offline...`}
              className="min-h-[42px] w-full rounded-lg border border-slate-700 bg-[#0E1422] pl-9 pr-3 text-base sm:text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
            {filteredEntries.slice(0, 60).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-2 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-100">
                    {item.series} #{item.issueNumber}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    {item.grade ? `Grade ${item.grade}` : "Raw / Ungraded"}
                    {item.quantity && item.quantity > 1 ? ` · Qty ${item.quantity}` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right font-mono tabular-nums">
                  {scope === "collection" ? (
                    <>
                      <p className="text-emerald-300 font-semibold">{fmtUsd(item.fmvUsd)}</p>
                      <p className="text-[10px] text-slate-400">Basis {fmtUsd(item.costUsd)}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-cyan-300 font-semibold">{fmtUsd(item.fmvUsd)}</p>
                      <p className="text-[10px] text-slate-400">Target {fmtUsd(item.targetUsd)}</p>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
