import { isCronAuthorized } from "@/lib/cron-auth";
import { NextRequest, NextResponse } from "next/server";
import { syncGoCollectCpi } from "@/lib/gocollect/cpi-sync";
import { getStorySummary } from "@/lib/comics/story-summary";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { runUnpricedProductApiBackfill } from "@/lib/pricing/pricecharting-backfill";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export interface NightlyReportDigest {
  id: string;
  timestamp: string;
  timestamp_formatted: string;
  status: "SUCCESS" | "PARTIAL" | "ERROR";
  duration_ms: number;
  tasks: {
    pricecharting_api: {
      status: "UP" | "DOWN";
      token_valid: boolean;
      latency_ms: number;
      message: string;
    };
    gocollect_cpi: {
      status: string;
      details?: Record<string, unknown>;
    };
    lore_prewarming: {
      status: "SUCCESS" | "SKIPPED" | "ERROR";
      books_processed: number;
      titles: string[];
    };
    system_health: {
      database: "CONNECTED" | "UNREACHABLE";
      node_version: string;
      memory_rss_mb: number;
    };
    equities_reconciliation?: {
      status: string;
      details?: Record<string, unknown>;
    };
  };
  summary: string;
}

// In-memory cache of the latest report for instant viewing
let latestReportCache: NightlyReportDigest | null = null;

export async function GET(req: NextRequest) {
  // Allow viewing latest report via ?view=latest without authentication
  const isViewOnly = req.nextUrl.searchParams.get("view") === "latest";
  if (isViewOnly && latestReportCache) {
    return NextResponse.json(latestReportCache);
  }

  // Authorization: Bearer CRON_SECRET / GPA_INGESTION_SECRET only (see lib/cron-auth.ts).
  const isAuthorized = isCronAuthorized(req.headers);

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized: Invalid CRON_SECRET" }, { status: 401 });
  }

  const startTime = Date.now();
  const reportId = crypto.randomUUID();
  const now = new Date();

  const report: NightlyReportDigest = {
    id: reportId,
    timestamp: now.toISOString(),
    timestamp_formatted: now.toLocaleString("en-US", { timeZone: "America/New_York" }) + " EDT",
    status: "SUCCESS",
    duration_ms: 0,
    tasks: {
      pricecharting_api: {
        status: "DOWN",
        token_valid: false,
        latency_ms: 0,
        message: "Pending",
      },
      gocollect_cpi: {
        status: "Pending",
      },
      lore_prewarming: {
        status: "SKIPPED",
        books_processed: 0,
        titles: [],
      },
      system_health: {
        database: "UNREACHABLE",
        node_version: process.version,
        memory_rss_mb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      },
    },
    summary: "",
  };

  // 1. Task: PriceCharting API Health & Active Token Verification
  const pcToken = process.env.PRICECHARTING_API_TOKEN || "";
  const pcStart = Date.now();
  try {
    const pcRes = await fetch(`https://www.pricecharting.com/api/products?t=${pcToken}&q=spider-man`, {
      cache: "no-store",
      headers: { "user-agent": "PanelProfitsBot/1.0" },
    });
    const pcLatency = Date.now() - pcStart;
    if (pcRes.ok) {
      const pcData = await pcRes.json();
      const count = Array.isArray(pcData?.products) ? pcData.products.length : 0;
      report.tasks.pricecharting_api = {
        status: "UP",
        token_valid: true,
        latency_ms: pcLatency,
        message: `Token valid and active. ${count} products matched test probe.`,
      };
    } else {
      report.tasks.pricecharting_api = {
        status: "DOWN",
        token_valid: false,
        latency_ms: pcLatency,
        message: `HTTP ${pcRes.status}: ${pcRes.statusText}`,
      };
      report.status = "PARTIAL";
    }
  } catch (err: unknown) {
    report.tasks.pricecharting_api = {
      status: "DOWN",
      token_valid: false,
      latency_ms: Date.now() - pcStart,
      message: (err as Error).message,
    };
    report.status = "PARTIAL";
  }

  // 2. Task: GoCollect CPI Sync
  try {
    const gcResult = await syncGoCollectCpi();
    report.tasks.gocollect_cpi = {
      status: gcResult.ok ? "SUCCESS" : "PARTIAL",
      details: gcResult as unknown as Record<string, unknown>,
    };
  } catch (err: unknown) {
    report.tasks.gocollect_cpi = {
      status: "ERROR",
      details: { error: (err as Error).message },
    };
    report.status = "PARTIAL";
  }

  // 3. Task: Lore & Due Diligence Pre-warming (Top Benchmark Books)
  // 3. Task: Dynamic Lore & Synopsis Enrichment (zero hardcoding; active rail + top volume comics < 650 chars)
  const db = createAdminServerClient();
  const prewarmedTitles: string[] = [];
  try {
    const { data: queueRows } = await db.rpc("get_synopsis_enrichment_queue", { p_limit: 6 });
    const dynamicQueue: Array<{
      pp_id: string;
      series: string;
      issue_number: string;
      publication_year: number | null;
      publisher: string | null;
      gcd_issue_id: number | null;
    }> = Array.isArray(queueRows) ? queueRows : [];

    for (const b of dynamicQueue) {
      if (Date.now() - startTime > 32_000) break;
      const summary = await getStorySummary({
        series: b.series,
        issueNumber: b.issue_number,
        year: b.publication_year,
        publisher: b.publisher,
        ppId: b.pp_id,
        gcdIssueId: b.gcd_issue_id,
      });
      if (summary) {
        prewarmedTitles.push(`${b.series} #${b.issue_number} (${summary.text.length}c · ${summary.source})`);
      }
    }
    report.tasks.lore_prewarming = {
      status: "SUCCESS",
      books_processed: prewarmedTitles.length,
      titles: prewarmedTitles,
    };
  } catch {
    report.tasks.lore_prewarming = {
      status: "ERROR",
      books_processed: prewarmedTitles.length,
      titles: prewarmedTitles,
    };
    report.status = "PARTIAL";
  }

  // 4. Task: Automated Unpriced Pricing Backfill + Database Reconciliation
  try {
    const { error: dbErr } = await db.from("issue_story_summaries").select("comic_key").limit(1);
    report.tasks.system_health.database = dbErr ? "UNREACHABLE" : "CONNECTED";

    if (!dbErr) {
      const apiBackfill = await runUnpricedProductApiBackfill({
        limit: 20,
        maxRuntimeMs: Math.max(8_000, 48_000 - (Date.now() - startTime)),
      });

      const [
        { data: recData, error: recErr },
        { data: covData, error: covErr },
        { data: refPriceData, error: refPriceErr },
      ] = await Promise.all([
        db.rpc("reconcile_verified_equities"),
        db.rpc("reconcile_catalog_covers_and_metadata"),
        db.rpc("reconcile_internal_reference_prices"),
      ]);
      report.tasks.equities_reconciliation =
        recErr || covErr || refPriceErr
          ? {
              status: "ERROR",
              details: {
                equitiesError: recErr?.message,
                coversError: covErr?.message,
                referencePricesError: refPriceErr?.message,
                pricecharting_api_backfill: apiBackfill,
              },
            }
          : {
              status: "SUCCESS",
              details: {
                equities: (recData as Record<string, unknown>) || {},
                catalog_covers: (covData as Record<string, unknown>) || {},
                reference_prices: (refPriceData as Record<string, unknown>) || {},
                pricecharting_api_backfill: apiBackfill,
              },
            };
      if (recErr || covErr || refPriceErr) report.status = "PARTIAL";
    }
  } catch (err: unknown) {
    report.tasks.system_health.database = "UNREACHABLE";
    report.tasks.equities_reconciliation = {
      status: "ERROR",
      details: { error: (err as Error).message },
    };
    report.status = "PARTIAL";
  }

  // Wrap-up Digest
  report.duration_ms = Date.now() - startTime;
  report.summary =
    report.status === "SUCCESS"
      ? `Nightly audit completed cleanly in ${report.duration_ms}ms. All providers responsive and equities reconciled.`
      : `Nightly audit completed with partial warnings in ${report.duration_ms}ms. Inspect task details.`;

  latestReportCache = report;

  return NextResponse.json(report, { status: report.status === "ERROR" ? 500 : 200 });
}

export async function POST(req: NextRequest) {
  return GET(req);
}
