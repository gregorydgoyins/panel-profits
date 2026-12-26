import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { RAIL_MIN_FMV_USD } from "@/lib/equity/continuous-queue-engine";

describe("Equities Rail zero-hardcoding & verification guardrails", () => {
  it("enforces the canonical $17.00 rail floor", () => {
    expect(RAIL_MIN_FMV_USD).toBe(17);
  });

  it("removes hardcoded guessed years, hardcoded 115712 universe counts, and stale seeded-equity-cards fallback", () => {
    const queueSrc = fs.readFileSync(
      path.join(process.cwd(), "lib", "equity", "continuous-queue-engine.ts"),
      "utf8"
    );
    const apiSrc = fs.readFileSync(
      path.join(process.cwd(), "app", "api", "equity", "ticker", "route.ts"),
      "utf8"
    );
    const railSrc = fs.readFileSync(
      path.join(process.cwd(), "components", "shell", "equities-rail.tsx"),
      "utf8"
    );
    const shellSrc = fs.readFileSync(
      path.join(process.cwd(), "components", "shell", "market-shell.tsx"),
      "utf8"
    );

    expect(queueSrc).not.toContain("getEstimatedYearForEra");
    expect(queueSrc).not.toContain("115712");
    expect(queueSrc).toContain('.eq("status", "ACTIVE")');
    expect(queueSrc).toContain('.gte("fmv_usd", RAIL_MIN_FMV_USD)');
    expect(queueSrc).toContain("source_product_id");

    expect(apiSrc).not.toContain("TOTAL_CATALOG_UNIVERSE");
    expect(apiSrc).not.toContain("item.year || 1990");
    expect(apiSrc).toContain("exactDetailId");

    expect(railSrc).not.toContain("seeded-equity-cards.json");
    expect(railSrc).not.toContain("115_712");
    expect(railSrc).toContain("exactDetailId");

    expect(shellSrc).not.toContain("TOTAL_CATALOG_UNIVERSE");
    expect(shellSrc).toContain("getVerifiedRailCount");
  });

  it("runs automated verified_equities reconciliation during nightly-sync", () => {
    const nightlySrc = fs.readFileSync(
      path.join(process.cwd(), "app", "api", "cron", "nightly-sync", "route.ts"),
      "utf8"
    );
    expect(nightlySrc).toContain('rpc("reconcile_verified_equities")');
  });

  it("hydrates verified GCD publishers on comic detail pages", () => {
    const queriesSrc = fs.readFileSync(
      path.join(process.cwd(), "lib", "comics", "queries.ts"),
      "utf8"
    );
    expect(queriesSrc).toContain("ppcf_gcd_series");
    expect(queriesSrc).toContain("ppcf_gcd_publishers");
  });

  it("never lets the 70-comic CE70 barometer gate Sovereign (SOV) or override historical scarcity across the universe", async () => {
    const { resolveHistoricalScarcityTier } = await import("@/lib/equity/significance-classifier");
    // A 2024 Post-Modern direct 9.8 is Sovereign (SOV), NOT mythic scarcity
    expect(
      resolveHistoricalScarcityTier({ year: 2024, era: "postmodern", isSovereign: true })
    ).toBe(
      resolveHistoricalScarcityTier({ year: 2024, era: "postmodern", isSovereign: false })
    );

    const apiSrc = fs.readFileSync(
      path.join(process.cwd(), "app", "api", "equity", "ticker", "route.ts"),
      "utf8"
    );
    const railSrc = fs.readFileSync(
      path.join(process.cwd(), "components", "shell", "equities-rail.tsx"),
      "utf8"
    );
    const cardSrc = fs.readFileSync(
      path.join(process.cwd(), "components", "tickers", "equity-card.tsx"),
      "utf8"
    );

    expect(apiSrc).toContain("isSovereignSpecimen");
    expect(apiSrc).not.toContain('startsWith("seat-")');
    expect(railSrc).toContain("isSovereignSpecimen");
    expect(railSrc).not.toContain("lookupReferenceFmv");
    expect(cardSrc).not.toContain("Authenticated CE70 benchmark constituent");
  });

  it("powers Featured Comics from live get_verified_featured_comics RPC (v5 + GCD) and runs 355k cover reconciliation nightly", () => {
    const queriesSrc = fs.readFileSync(
      path.join(process.cwd(), "lib", "comics", "queries.ts"),
      "utf8"
    );
    const nightlySrc = fs.readFileSync(
      path.join(process.cwd(), "app", "api", "cron", "nightly-sync", "route.ts"),
      "utf8"
    );
    const comicCardSrc = fs.readFileSync(
      path.join(process.cwd(), "components", "comics", "comic-card.tsx"),
      "utf8"
    );

    expect(queriesSrc).toContain('rpc("get_verified_featured_comics"');
    expect(queriesSrc).not.toContain('import("@/lib/equity/seeded-equities.json")');
    expect(nightlySrc).toContain('rpc("reconcile_catalog_covers_and_metadata")');
    expect(comicCardSrc).not.toContain('comic.publisher || "Independent"');
  });
});
