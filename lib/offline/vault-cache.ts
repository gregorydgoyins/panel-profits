export type VaultScope = "collection" | "watchlist";

export interface OfflineVaultEntry {
  id: string;
  comicId: string;
  series: string;
  issueNumber: string;
  grade?: string | null;
  quantity?: number | null;
  costUsd?: number | null;
  fmvUsd?: number | null;
  targetUsd?: number | null;
}

export interface StoredVaultSnapshot {
  key: string;
  scope: VaultScope;
  userId: string;
  syncedAt: string;
  itemCount: number;
  entries: OfflineVaultEntry[];
}

const DB_NAME = "cbse_offline_vault";
const DB_VERSION = 1;
const STORE_NAME = "snapshots";

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "key" });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export function buildVaultKey(scope: VaultScope, userId: string): string {
  return `${scope}:${userId}`;
}

export async function saveVaultSnapshot(
  scope: VaultScope,
  userId: string,
  entries: OfflineVaultEntry[]
): Promise<StoredVaultSnapshot | null> {
  const db = await openVaultDb();
  if (!db) return null;

  const snapshot: StoredVaultSnapshot = {
    key: buildVaultKey(scope, userId),
    scope,
    userId,
    syncedAt: new Date().toISOString(),
    itemCount: entries.length,
    entries,
  };

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(snapshot);
      tx.oncomplete = () => {
        db.close();
        resolve(snapshot);
      };
      tx.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function loadVaultSnapshot(
  scope: VaultScope,
  userId: string
): Promise<StoredVaultSnapshot | null> {
  const db = await openVaultDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(buildVaultKey(scope, userId));
      req.onsuccess = () => {
        db.close();
        resolve((req.result as StoredVaultSnapshot | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}
