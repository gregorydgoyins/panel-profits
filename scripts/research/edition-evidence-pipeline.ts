#!/usr/bin/env node
/**
 * External, repeatable research runner for comic print-run and edition-population work.
 *
 * The manifest is the human-reviewed research brief. This runner fetches every source,
 * records a SHA-256 of the fetched body, calculates ranges, flags conflicts, and can
 * publish only rows explicitly marked VERIFIED. It never turns a range into an exact.
 *
 * Usage:
 *   node --experimental-strip-types --env-file=.env.local \
 *     scripts/research/edition-evidence-pipeline.ts \
 *     --manifest scripts/research/manifests/asm300.json \
 *     --out /tmp/asm300-evidence.json
 *
 * Add --apply only after the generated report has been checked by a reviewer. The
 * service-role key is read from the environment and is never written to the report.
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

type ReviewStatus = 'DRAFT' | 'REVIEWED' | 'VERIFIED' | 'REJECTED';
type EvidenceKind =
  | 'CGC_CENSUS'
  | 'PUBLISHER_PRINT_RUN'
  | 'USPS_CIRCULATION'
  | 'COMICHRON'
  | 'DIAMOND'
  | 'GCD'
  | 'PRINTRUN'
  | 'GPANALYSIS'
  | 'SLABDATA'
  | 'AUCTION'
  | 'DEALER_ASK';

interface SourceSpec {
  id: string;
  kind: EvidenceKind;
  url: string;
  observedAt?: string;
  claim: string;
  values?: Record<string, number | string | null>;
  independentGroup: string;
}

interface Manifest {
  catalogId: string;
  baseCatalogId?: string | null;
  title: string;
  issueNumber: string;
  publicationYear: number;
  edition?: string;
  grade?: string;
  reviewStatus: ReviewStatus;
  sources: SourceSpec[];
  model?: {
    printRun?: { value: number; low?: number; high?: number; unit: string; basis: string };
    editionPrintShare?: { edition: string; low: number; high: number; basis: string };
    censusShare?: { edition: string; grade: string; low: number; high: number; basis: string };
    baseCensus?: { grade: string; value: number; source: string };
  };
}

interface FetchedSource extends SourceSpec {
  httpStatus: number | null;
  fetchedAt: string;
  sha256: string | null;
  bytes: number;
  fetchError?: string;
}

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function hasFlag(name: string): boolean {
  return process.argv.includes(name);
}

function assertRange(low: number, high: number, label: string) {
  if (!Number.isFinite(low) || !Number.isFinite(high) || low <= 0 || high < low || high > 1) {
    throw new Error(`${label} must be a range within (0, 1]`);
  }
}

function calculate(manifest: Manifest) {
  const model = manifest.model ?? {};
  const output: Record<string, unknown> = {};

  if (model.printRun) {
    const low = model.printRun.low ?? model.printRun.value;
    const high = model.printRun.high ?? model.printRun.value;
    if (low <= 0 || high < low) throw new Error('printRun range is invalid');
    output.printRun = { low, high, midpoint: (low + high) / 2, unit: model.printRun.unit, basis: model.printRun.basis };
  }

  if (model.editionPrintShare && output.printRun) {
    assertRange(model.editionPrintShare.low, model.editionPrintShare.high, 'editionPrintShare');
    const total = output.printRun as { low: number; high: number };
    const share = model.editionPrintShare;
    output.editionPrintRun = {
      edition: share.edition,
      low: Math.round(total.low * share.low),
      high: Math.round(total.high * share.high),
      shareLow: share.low,
      shareHigh: share.high,
      complementLow: 1 - share.high,
      complementHigh: 1 - share.low,
      basis: share.basis,
    };
  }

  if (model.censusShare && model.baseCensus) {
    assertRange(model.censusShare.low, model.censusShare.high, 'censusShare');
    const share = model.censusShare;
    const base = model.baseCensus.value;
    if (!Number.isInteger(base) || base < 0) throw new Error('baseCensus.value must be a non-negative integer');
    output.editionCensus = {
      edition: share.edition,
      grade: share.grade,
      baseCensus: base,
      low: Math.round(base * share.low),
      high: Math.round(base * share.high),
      midpoint: Math.round(base * ((share.low + share.high) / 2)),
      shareLow: share.low,
      shareHigh: share.high,
      baseSource: model.baseCensus.source,
      basis: share.basis,
    };
  }

  const groups = new Set(manifest.sources.map((source) => source.independentGroup));
  const exactSources = manifest.sources.filter((source) => source.kind === 'PUBLISHER_PRINT_RUN');
  const sourceConflict = manifest.sources.some((source) => /\bconflict(?:s|ing)?\b|\bcontradict(?:s|ory)?\b/i.test(source.claim));
  const verification = {
    independentSourceGroups: groups.size,
    hasPublisherOrPostalSource: exactSources.length > 0 || manifest.sources.some((s) => s.kind === 'USPS_CIRCULATION'),
    sourceConflict,
    publishable: manifest.reviewStatus === 'VERIFIED' && !sourceConflict && groups.size >= 2,
    rule: 'Publish only after two independent source groups, no unresolved conflict, and explicit VERIFIED review status.',
  };

  return { ...output, verification };
}

async function fetchSource(source: SourceSpec): Promise<FetchedSource> {
  const fetchedAt = new Date().toISOString();
  try {
    const response = await fetch(source.url, {
      headers: { 'user-agent': 'PanelProfitsResearch/1.0 (+evidence audit)' },
      redirect: 'follow',
    });
    const body = await response.text();
    return {
      ...source,
      httpStatus: response.status,
      fetchedAt,
      sha256: createHash('sha256').update(body).digest('hex'),
      bytes: Buffer.byteLength(body),
      ...(response.ok ? {} : { fetchError: `HTTP ${response.status}` }),
    };
  } catch (error) {
    return {
      ...source,
      httpStatus: null,
      fetchedAt,
      sha256: null,
      bytes: 0,
      fetchError: error instanceof Error ? error.message : String(error),
    };
  }
}

async function applyReport(report: any) {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('--apply requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  if (!report.verification?.publishable) {
    throw new Error('Report is not publishable. Set reviewStatus=VERIFIED and resolve verification checks first.');
  }
  const db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  const evidenceRows = report.sources.map((source: FetchedSource) => ({
    catalog_id: report.catalogId,
    field_name: 'research_source',
    value_numeric: null,
    value_text: source.claim,
    unit: null,
    source_kind: source.kind,
    source_url: source.url,
    source_locator: source.id,
    source_observed_at: source.observedAt ?? null,
    fetched_at: source.fetchedAt,
    source_sha256: source.sha256,
    extraction_method: 'MANIFEST_REVIEW',
    review_status: report.reviewStatus,
    verification_notes: source.fetchError ?? '',
  }));
  const { error: evidenceError } = await db.from('comic_research_evidence').upsert(evidenceRows, {
    onConflict: 'catalog_id,field_name,source_kind,source_url,source_locator',
  });
  if (evidenceError) throw evidenceError;

  const census = report.editionCensus;
  if (census) {
    const { error } = await db.from('comic_edition_population_models').upsert({
      catalog_id: report.catalogId,
      base_catalog_id: report.baseCatalogId ?? null,
      edition: census.edition,
      grade: census.grade,
      model_kind: 'EDITION_SHARE_RANGE_X_VERIFIED_BASE_CENSUS',
      source_name: 'GPAnalysis / SlabData market audit',
      source_url: report.sources.find((s: FetchedSource) => s.kind === 'GPANALYSIS')?.url ?? report.sources[0]?.url,
      source_claim: 'Modeled range from an external edition-share audit; not a separate CGC census row.',
      census_share: (census.shareLow + census.shareHigh) / 2,
      census_share_low: census.shareLow,
      census_share_high: census.shareHigh,
      verification_status: 'VERIFIED',
      verification_notes: 'Base CGC row is pooled/legacy; edition count remains modeled.',
      confidence: 'MEDIUM',
      observed_at: report.generatedAt,
    }, { onConflict: 'catalog_id,edition,grade,source_url' });
    if (error) throw error;
  }
}

async function main() {
  const manifestPath = arg('--manifest');
  const outPath = arg('--out') ?? 'research-evidence-report.json';
  if (!manifestPath) throw new Error('--manifest is required');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as Manifest;
  const sources = await Promise.all(manifest.sources.map(fetchSource));
  const report: any = {
    ...manifest,
    generatedAt: new Date().toISOString(),
    sources,
    ...calculate(manifest),
  };
  const fetchFailures = sources.filter((source) => source.httpStatus == null || source.httpStatus < 200 || source.httpStatus >= 300).length;
  report.verification.fetchFailures = fetchFailures;
  report.verification.publishable = report.verification.publishable && fetchFailures === 0;
  await writeFile(outPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify({ outPath, catalogId: report.catalogId, verification: report.verification, calculations: { printRun: report.printRun, editionPrintRun: report.editionPrintRun, editionCensus: report.editionCensus } }, null, 2));
  if (hasFlag('--apply')) await applyReport(report);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
