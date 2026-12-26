import "fake-indexeddb/auto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildVaultKey,
  loadVaultSnapshot,
  saveVaultSnapshot,
  type OfflineVaultEntry,
} from "@/lib/offline/vault-cache";
import capacitorConfig from "@/capacitor.config";

describe("P2 mobile & offline features", () => {
  it("persists and reloads offline vault snapshots via IndexedDB", async () => {
    const entries: OfflineVaultEntry[] = [
      {
        id: "holding-1",
        comicId: "1001",
        series: "Amazing Spider-Man",
        issueNumber: "300",
        grade: "9.8",
        quantity: 1,
        costUsd: 420,
        fmvUsd: 1850,
      },
      {
        id: "holding-2",
        comicId: "2002",
        series: "Uncanny X-Men",
        issueNumber: "266",
        grade: "Raw",
        quantity: 2,
        costUsd: 95,
        fmvUsd: 240,
      },
    ];

    expect(buildVaultKey("collection", "user-abc")).toBe("collection:user-abc");

    const saved = await saveVaultSnapshot("collection", "user-abc", entries);
    expect(saved).not.toBeNull();
    expect(saved?.itemCount).toBe(2);

    const loaded = await loadVaultSnapshot("collection", "user-abc");
    expect(loaded).not.toBeNull();
    expect(loaded?.key).toBe("collection:user-abc");
    expect(loaded?.entries).toHaveLength(2);
    expect(loaded?.entries[0]?.series).toBe("Amazing Spider-Man");
    expect(loaded?.entries[1]?.fmvUsd).toBe(240);
  });

  it("configures Capacitor for canonical comicbookstockexchange.com and dark terminal theme", () => {
    expect(capacitorConfig.appId).toBe("com.comicbookstockexchange.app");
    expect(capacitorConfig.server.url).toBe("https://comicbookstockexchange.com");
    expect(capacitorConfig.server.cleartext).toBe(false);
    expect(capacitorConfig.backgroundColor).toBe("#07080B");
    expect(capacitorConfig.plugins.StatusBar.style).toBe("DARK");
  });

  it("registers Web Push handlers and offline vault route caching in public/sw.js", () => {
    const swPath = path.join(process.cwd(), "public", "sw.js");
    const swSource = fs.readFileSync(swPath, "utf8");

    expect(swSource).toContain("cbse-app-shell-v2");
    expect(swSource).toContain("cbse-vault-pages-v2");
    expect(swSource).toContain('"/collection"');
    expect(swSource).toContain('"/watchlist"');
    expect(swSource).toContain('"/bin-radar"');
    expect(swSource).toContain('addEventListener("push"');
    expect(swSource).toContain('addEventListener("notificationclick"');
  });

  it("enables self-origin camera permission for Bin Radar UPC scanning", () => {
    const configPath = path.join(process.cwd(), "next.config.ts");
    const configSource = fs.readFileSync(configPath, "utf8");
    expect(configSource).toContain("camera=(self)");
  });
});
