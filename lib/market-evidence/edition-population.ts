import { createCleanReadOnlyServerClient } from '@/lib/supabase/admin';

export interface EditionPopulationModel {
  edition: string;
  grade: string;
  estimatedCount: number;
  estimatedCountLow: number;
  estimatedCountHigh: number;
  baseCensusCount: number;
  censusShare: number;
  censusShareLow: number;
  censusShareHigh: number;
  confidence: string;
  sourceName: string;
  sourceUrl: string;
  sourceClaim: string;
  method: string;
}

/**
 * Derives an edition population only when a source-backed edition share exists.
 * The base CGC count is fetched live; no population count is hardcoded here.
 */
export async function loadEditionPopulationModel(input: {
  catalogId: string;
  edition: string;
  grade: string;
  series: string;
  issueNumber: string;
  publicationYear?: number | null;
}): Promise<EditionPopulationModel | null> {
  const db = createCleanReadOnlyServerClient();
  const { data: model, error: modelError } = await db
    .from('comic_edition_population_models')
    .select('edition,grade,model_kind,source_name,source_url,source_claim,census_share,census_share_low,census_share_high,confidence,base_catalog_id,verification_status,verification_notes')
    .eq('catalog_id', input.catalogId)
    .eq('edition', input.edition.toLowerCase())
    .eq('grade', input.grade)
    .maybeSingle();
  if (modelError || !model) return null;

  const titleCandidates = Array.from(new Set([
    input.series.trim(),
    input.series.replace(/^The\s+/i, '').trim(),
    `The ${input.series.replace(/^The\s+/i, '').trim()}`,
  ]));
  let query = db
    .from('cgc_population')
    .select('total,pop,year')
    .in('title', titleCandidates)
    .eq('issue_number', input.issueNumber)
    .is('variant', null)
    .order('total', { ascending: false })
    .limit(25);
  const { data: rows, error: censusError } = await query;
  if (censusError) return null;
  const year = input.publicationYear == null ? null : Number(input.publicationYear);
  const row = (rows ?? []).find((r: any) => year != null && Number(r.year) === year)
    ?? (rows ?? []).find((r: any) => r.year == null && year == null);
  const baseCount = Number(row?.pop?.[input.grade.replace('.', '_')] ?? 0);
  if (!Number.isFinite(baseCount) || baseCount <= 0) return null;

  const share = Number(model.census_share);
  const shareLow = Number(model.census_share_low ?? share);
  const shareHigh = Number(model.census_share_high ?? share);
  const estimatedCountLow = Math.max(1, Math.round(baseCount * shareLow));
  const estimatedCountHigh = Math.max(estimatedCountLow, Math.round(baseCount * shareHigh));
  const estimatedCount = Math.round((estimatedCountLow + estimatedCountHigh) / 2);
  return {
    edition: String(model.edition),
    grade: String(model.grade),
    estimatedCount,
    estimatedCountLow,
    estimatedCountHigh,
    baseCensusCount: baseCount,
    censusShare: share,
    censusShareLow: shareLow,
    censusShareHigh: shareHigh,
    confidence: String(model.confidence),
    sourceName: String(model.source_name),
    sourceUrl: String(model.source_url),
    sourceClaim: String(model.source_claim),
    method: String(model.model_kind),
  };
}
