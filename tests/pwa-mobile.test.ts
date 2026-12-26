import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import manifest from "@/app/manifest";

describe("PWA Manifest & Mobile App Assets", () => {
  it("declares a standalone mobile-ready web app manifest with shortcuts and icons", () => {
    const data = manifest();

    expect(data.name).toContain("ComicBookStockExchange.com");
    expect(data.short_name).toBe("CBSE");
    expect(data.display).toBe("standalone");
    expect(data.start_url).toBe("/");
    expect(data.theme_color).toBe("#07080B");
    expect(data.background_color).toBe("#07080B");

    const icons = data.icons || [];
    expect(icons.some((i) => i.sizes === "192x192")).toBe(true);
    expect(icons.some((i) => i.sizes === "512x512" && i.purpose === "maskable")).toBe(true);
    expect((data.shortcuts || []).length).toBeGreaterThanOrEqual(4);
  });

  it("includes generated PNG PWA icons and service worker in public/", () => {
    const publicDir = path.join(process.cwd(), "public");
    expect(fs.existsSync(path.join(publicDir, "sw.js"))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, "icons/icon-192.png"))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, "icons/icon-512.png"))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, "icons/icon-maskable-512.png"))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, "icons/apple-touch-icon.png"))).toBe(true);
  });
});
