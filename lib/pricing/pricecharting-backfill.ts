import { createAdminServerClient } from "@/lib/supabase/admin";
import {
  translatePriceChartingJson,
  type PriceChartingRawJson,
  type TranslatedComicPricing,
} from "@/lib/pricing/pricecharting-adapter";

const EXPECTED_CSV_HEADER =
  "id,console-name,product-name,loose-price,cib-price,new-price,graded-price,box-only-price,manual-only-price,bgs-10-price,condition-9-price,condition-10-price,condition-13-price,condition-14-price,condition-15-price,condition-16-price,condition-17-price,condition-18-price,condition-19-price,condition-20-price,condition-21-price,condition-22-price,gamestop-price,gamestop-trade-price,retail-loose-buy,retail-loose-sell,retail-cib-buy,retail-cib-sell,retail-new-buy,retail-new-sell,upc,sales-volume,genre,tcg-id,asin,epid,release-date";

const MIN_CSV_ROWS = 300_000;
const CSV_COMMIT_PARTS = 16;
const CSV_CHUNK_BYTES = 1_500_000;

export interface PriceChartingCsvSyncResult {
  status: "SUCCESS" | "SKIPPED_ALREADY_LOADED" | "CLOUD_IP_BLOCKED" | "MISSING_TOKEN" | "ERROR";
  label: string;
  staged_rows?: number;
  updated_rows?: number;
  history_rows?: number;
  http_status?: number;
  message: string;
}

export interface UnpricedApiBackfillResult {
  status: "SUCCESS" | "MISSING_TOKEN" | "ERROR";
  attempted: number;
  priced_discovered: number;
  still_unpriced_stamped: number;
  api_errors: number;
  discovered_samples: Array<{
    pp_id: string;
    title: string;
    raw: number | null;
    grade_9_8: number | null;
    matched_via: "pp_id" | "upc";
  }>;
  duration_ms: number;
  message: string;
}

function hasAnyPositiveGrade(pricing: TranslatedComicPricing | null): boolean {
  if (!pricing) return false;
  return Object.values(pricing.grades).some((v) => v != null && Number(v) > 0);
}

/**
 * Attempts to pull PriceCharting's official Legendary daily comic CSV directly into the
 * existing pp_stage_csv_chunk -> pp_commit_prices Postgres pipeline.
 * If PriceCharting rejects cloud-datacenter IPs (HTTP 403/429), returns CLOUD_IP_BLOCKED
 * cleanly so callers automatically fall back to the authenticated JSON Product API backfill.
 */
export async function runPriceChartingCsvSync(opts?: { force?: boolean }): Promise<PriceChartingCsvSyncResult> {
  const token = (process.env.PRICECHARTING_API_TOKEN || "").trim();
  const snap = new Date().toISOString().slice(0, 10);
  const label = `PriceCharting nightly ${snap}`;

  if (!token) {
    return { status: "MISSING_TOKEN", label, message: "PRICECHARTING_API_TOKEN is not configured." };
  }

  const db = createAdminServerClient();

  if (!opts?.force) {
    const { data: existing } = await db
      .from("pp_price_history")
      .select("pp_id")
      .eq("snapshot_label", label)
      .limit(1);
    if (existing && existing.length > 0) {
      return {
        status: "SKIPPED_ALREADY_LOADED",
        label,
        message: `Daily CSV snapshot '${label}' is already loaded.`,
      };
    }
  }

  const csvUrl = `https://www.pricecharting.com/price-guides/download-custom?t=${encodeURIComponent(token)}&category=comic-books`;

  let res: Response;
  try {
    res = await fetch(csvUrl, {
      cache: "no-store",
      headers: {
        "user-agent": "PanelProfitsBot/1.0 (+https://comicbookstockexchange.com)",
        accept: "text/csv,text/plain,*/*",
      },
      signal: AbortSignal.timeout(30_000),
    });
  } catch (err) {
    return {
      status: "ERROR",
      label,
      message: `CSV download fetch failed: ${String((err as Error).message || err)}`,
    };
  }

  if (res.status === 403 || res.status === 429) {
    return {
      status: "CLOUD_IP_BLOCKED",
      label,
      http_status: res.status,
      message: `PriceCharting bulk CSV returned HTTP ${res.status} from cloud server IP; use collector extension for full CSV or fall back to authenticated Product API.`,
    };
  }
  if (!res.ok || !res.body) {
    return {
      status: "ERROR",
      label,
      http_status: res.status,
      message: `PriceCharting CSV endpoint returned HTTP ${res.status}.`,
    };
  }

  try {
    await db.from("pp_price_stage").delete().eq("run_label", label);

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";
    let isFirst = true;
    let totalStaged = 0;

    const flushChunk = async (chunkText: string, firstChunk: boolean) => {
      if (!chunkText.trim()) return;
      let payload = chunkText;
      if (firstChunk) {
        payload = payload.replace(/^\uFEFF/, "");
        const nl = payload.indexOf("\n");
        const hdr = payload.slice(0, nl === -1 ? payload.length : nl).replace(/[\r ]+$/g, "");
        if (hdr !== EXPECTED_CSV_HEADER) {
          throw new Error("CSV header does not match expected 37-column PriceCharting layout");
        }
      }
      const { data, error } = await db.rpc("pp_stage_csv_chunk", {
        p_label: label,
        p_chunk: payload,
        p_skip_header: firstChunk,
      });
      if (error) throw new Error(`pp_stage_csv_chunk failed: ${error.message}`);
      totalStaged += Number(data || 0);
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      if (buffer.length >= CSV_CHUNK_BYTES) {
        const lastNl = buffer.lastIndexOf("\n");
        if (lastNl > 0) {
          const toFlush = buffer.slice(0, lastNl + 1);
          buffer = buffer.slice(lastNl + 1);
          await flushChunk(toFlush, isFirst);
          isFirst = false;
        }
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      await flushChunk(buffer, isFirst);
    }

    const { count } = await db
      .from("pp_price_stage")
      .select("pp_id", { count: "exact", head: true })
      .eq("run_label", label);
    const stagedRows = count ?? totalStaged;

    const { data: prev } = await db.rpc("pp_prev_snapshot_rows");
    const prevRows = Number(prev ?? 0);
    if (stagedRows < MIN_CSV_ROWS || (prevRows > 0 && stagedRows * 100 < prevRows * 90)) {
      await db.from("pp_price_stage").delete().eq("run_label", label);
      return {
        status: "ERROR",
        label,
        staged_rows: stagedRows,
        message: `Rejected incomplete CSV (${stagedRows} rows vs previous ${prevRows}); staging cleared.`,
      };
    }

    let updatedRows = 0;
    let historyRows = 0;
    for (let part = 0; part < CSV_COMMIT_PARTS; part++) {
      const { data: cData, error: cErr } = await db.rpc("pp_commit_prices", {
        p_label: label,
        p_snap: snap,
        p_part: part,
        p_parts: CSV_COMMIT_PARTS,
      });
      if (cErr) throw new Error(`pp_commit_prices part ${part} failed: ${cErr.message}`);
      updatedRows += Number((cData as any)?.rows_updated || 0);
      historyRows += Number((cData as any)?.history_rows || 0);
    }

    await db.from("pp_price_stage").delete().eq("run_label", label);

    return {
      status: "SUCCESS",
      label,
      staged_rows: stagedRows,
      updated_rows: updatedRows,
      history_rows: historyRows,
      message: `Committed ${updatedRows} updated comic rows (${historyRows} history rows) from ${stagedRows} staged CSV rows.`,
    };
  } catch (err) {
    try {
      await db.from("pp_price_stage").delete().eq("run_label", label);
    } catch {
      /* best-effort staging cleanup */
    }
    return {
      status: "ERROR",
      label,
      message: String((err as Error).message || err),
    };
  }
}

async function fetchProductByQuery(
  token: string,
  param: "id" | "upc",
  value: string
): Promise<TranslatedComicPricing | null> {
  const url = `https://www.pricecharting.com/api/product?t=${encodeURIComponent(token)}&${param}=${encodeURIComponent(value)}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "user-agent": "PanelProfitsBot/1.0 (+https://comicbookstockexchange.com)" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return null;
  const raw = (await res.json()) as PriceChartingRawJson;
  if (raw?.status !== "success") return null;
  return translatePriceChartingJson(raw);
}

/**
 * Automated unpriced-catalog backfill using PriceCharting's official authenticated JSON Product API
 * (works directly from Render cloud servers using PRICECHARTING_API_TOKEN).
 * Pulls unpriced books from `get_unpriced_backfill_queue`, checks exact `pp_id` then `pp_upc`,
 * writes all 15 verified grade slots + dealer bid/ask quotes via `apply_pricecharting_product_update`,
 * and stamps `pp_prices_refreshed_at` so every run makes steady forward progress through the catalog.
 */
export async function runUnpricedProductApiBackfill(opts?: {
  limit?: number;
  maxRuntimeMs?: number;
}): Promise<UnpricedApiBackfillResult> {
  const startedAt = Date.now();
  const token = (process.env.PRICECHARTING_API_TOKEN || "").trim();
  if (!token) {
    return {
      status: "MISSING_TOKEN",
      attempted: 0,
      priced_discovered: 0,
      still_unpriced_stamped: 0,
      api_errors: 0,
      discovered_samples: [],
      duration_ms: 0,
      message: "PRICECHARTING_API_TOKEN is not configured.",
    };
  }

  const limit = Math.max(1, Math.min(opts?.limit ?? 30, 120));
  const maxRuntimeMs = Math.max(8_000, Math.min(opts?.maxRuntimeMs ?? 38_000, 52_000));
  const db = createAdminServerClient();

  const { data: queue, error: qErr } = await db.rpc("get_unpriced_backfill_queue", { p_limit: limit });
  if (qErr) {
    return {
      status: "ERROR",
      attempted: 0,
      priced_discovered: 0,
      still_unpriced_stamped: 0,
      api_errors: 1,
      discovered_samples: [],
      duration_ms: Date.now() - startedAt,
      message: `get_unpriced_backfill_queue failed: ${qErr.message}`,
    };
  }

  const rows: Array<{
    pp_id: string;
    pp_series: string;
    pp_issue: string;
    pp_publication_year: number | null;
    pp_upc: string | null;
  }> = Array.isArray(queue) ? queue : [];

  let attempted = 0;
  let pricedDiscovered = 0;
  let stillUnpricedStamped = 0;
  let apiErrors = 0;
  const discoveredSamples: UnpricedApiBackfillResult["discovered_samples"] = [];
  const snapshotLabel = `PriceCharting API backfill ${new Date().toISOString().slice(0, 10)}`;

  for (const row of rows) {
    if (Date.now() - startedAt >= maxRuntimeMs) break;
    attempted++;

    try {
      let matchedVia: "pp_id" | "upc" = "pp_id";
      let translated = await fetchProductByQuery(token, "id", row.pp_id);

      if (!hasAnyPositiveGrade(translated) && row.pp_upc && row.pp_upc.trim().length >= 8) {
        const upcHit = await fetchProductByQuery(token, "upc", row.pp_upc.trim());
        if (hasAnyPositiveGrade(upcHit)) {
          translated = upcHit;
          matchedVia = "upc";
        }
      }

      const foundPrice = hasAnyPositiveGrade(translated);
      const g = translated?.grades;
      const dq = translated?.dealerQuotes;

      const { error: uErr } = await db.rpc("apply_pricecharting_product_update", {
        p_pp_id: row.pp_id,
        p_sales_volume: translated?.salesVolumeYearly ?? null,
        p_price_raw: g?.RAW ?? null,
        p_price_2_0: g?.["2.0"] ?? null,
        p_price_3_0: g?.["3.0"] ?? null,
        p_price_4_0: g?.["4.0"] ?? null,
        p_price_5_0: g?.["5.0"] ?? null,
        p_price_6_0: g?.["6.0"] ?? null,
        p_price_7_0: g?.["7.0"] ?? null,
        p_price_8_0: g?.["8.0"] ?? null,
        p_price_9_0: g?.["9.0"] ?? null,
        p_price_9_2: g?.["9.2"] ?? null,
        p_price_9_4: g?.["9.4"] ?? null,
        p_price_9_6: g?.["9.6"] ?? null,
        p_price_9_8: g?.["9.8"] ?? null,
        p_price_9_8_sell: g?.["9.8_sell"] ?? null,
        p_price_10_0: g?.["10.0"] ?? null,
        p_retail_raw_buy: dq?.raw.bid ?? null,
        p_retail_raw_sell: dq?.raw.ask ?? null,
        p_retail_4_0_buy: dq?.grade4_0.bid ?? null,
        p_retail_4_0_sell: dq?.grade4_0.ask ?? null,
        p_retail_6_0_buy: dq?.grade6_0.bid ?? null,
        p_retail_6_0_sell: dq?.grade6_0.ask ?? null,
        p_snapshot_label: snapshotLabel,
      });

      if (uErr) {
        apiErrors++;
        continue;
      }

      if (foundPrice) {
        pricedDiscovered++;
        if (discoveredSamples.length < 10) {
          discoveredSamples.push({
            pp_id: row.pp_id,
            title: `${row.pp_series} #${row.pp_issue}${row.pp_publication_year ? ` (${row.pp_publication_year})` : ""}`,
            raw: g?.RAW ?? null,
            grade_9_8: g?.["9.8"] ?? null,
            matched_via: matchedVia,
          });
        }
      } else {
        stillUnpricedStamped++;
      }

      // Gentle pacing (~180ms) to respect PriceCharting API limits cleanly
      await new Promise((r) => setTimeout(r, 180));
    } catch {
      apiErrors++;
    }
  }

  return {
    status: "SUCCESS",
    attempted,
    priced_discovered: pricedDiscovered,
    still_unpriced_stamped: stillUnpricedStamped,
    api_errors: apiErrors,
    discovered_samples: discoveredSamples,
    duration_ms: Date.now() - startedAt,
    message: `Checked ${attempted} unpriced comics via PriceCharting API: ${pricedDiscovered} newly priced, ${stillUnpricedStamped} still unpriced (stamped), ${apiErrors} errors.`,
  };
}
