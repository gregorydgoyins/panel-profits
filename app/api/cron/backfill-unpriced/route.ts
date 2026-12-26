import { NextRequest, NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";
import { createAdminServerClient } from "@/lib/supabase/admin";
import {
  runPriceChartingCsvSync,
  runUnpricedProductApiBackfill,
} from "@/lib/pricing/pricecharting-backfill";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Automated multi-source pricing backfill cron for unpriced comics:
 *  1) Internal Supabase source-attributed reconciliation (Verified Completed Sales UPC + ComicBase Guide + PPCF observations)
 *  2) PriceCharting Legendary daily CSV pull (when mode=csv or mode=auto; automatically detects cloud-IP 403 and falls back)
 *  3) PriceCharting official authenticated JSON Product API backfill (by exact pp_id + pp_upc)
 *  4) Re-runs reconcile_verified_equities when newly priced books are discovered so $17+ issues enter the live rail.
 */
export async function GET(req: NextRequest) {
  if (!isCronAuthorized(req.headers)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = Date.now();
  const mode = (req.nextUrl.searchParams.get("mode") || "auto").toLowerCase();
  const limit = Math.max(1, Math.min(Number(req.nextUrl.searchParams.get("limit")) || 35, 100));
  const forceCsv = req.nextUrl.searchParams.get("force") === "1";

  const db = createAdminServerClient();

  const internalRes = await db.rpc("reconcile_internal_reference_prices");

  let csvResult = null;
  if (mode === "csv" || mode === "auto") {
    csvResult = await runPriceChartingCsvSync({ force: forceCsv });
  }

  let apiResult = null;
  if (mode === "api" || (mode === "auto" && csvResult?.status !== "SUCCESS")) {
    const remainingBudgetMs = Math.max(12_000, 48_000 - (Date.now() - startedAt));
    apiResult = await runUnpricedProductApiBackfill({
      limit,
      maxRuntimeMs: remainingBudgetMs,
    });
  }

  let equitiesReconciled = null;
  const discoveredCount =
    Number((internalRes.data as any)?.total_backfilled || 0) +
    Number(csvResult?.updated_rows || 0) +
    Number(apiResult?.priced_discovered || 0);

  if (discoveredCount > 0) {
    const { data, error } = await db.rpc("reconcile_verified_equities");
    equitiesReconciled = error ? { error: error.message } : data;
  }

  return NextResponse.json({
    ok: true,
    mode,
    duration_ms: Date.now() - startedAt,
    internal_backfill: internalRes.error ? { error: internalRes.error.message } : internalRes.data,
    pricecharting_csv: csvResult,
    pricecharting_product_api: apiResult,
    equities_reconciled: equitiesReconciled,
  });
}

export async function POST(req: NextRequest) {
  return GET(req);
}
