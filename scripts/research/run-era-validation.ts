#!/usr/bin/env node
/** Run the cross-era validation report using measured database fields only. */
import { writeFile } from 'node:fs/promises';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error('Set SUPABASE_URL and a Supabase key.');
const out = process.argv[process.argv.indexOf('--out') + 1] ?? 'era-validation-report.json';
const db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

const { data: cohort, error: cohortError } = await db
  .from('comic_research_validation_cohort')
  .select('era,catalog_id,census_status,print_run_status,edition_status,survival_status,sample_status')
  .order('era')
  .limit(100);
if (cohortError) throw cohortError;
const ids = (cohort ?? []).map((row) => row.catalog_id);
const { data: queue, error: queueError } = await db
  .from('comic_research_queue')
  .select('catalog_id,title,issue_number,publication_year,edition,cgc_total,cgc_98,priority')
  .in('catalog_id', ids);
if (queueError) throw queueError;
const byId = new Map((queue ?? []).map((row) => [row.catalog_id, row]));

function sampleStatusField(field: string): 'print_run_status' | 'edition_status' | 'survival_status' {
  if (field.startsWith('issue')) return 'print_run_status';
  if (field.startsWith('edition')) return 'edition_status';
  return 'survival_status';
}

const rows = (cohort ?? []).map((sample) => {
  const book = byId.get(sample.catalog_id);
  const total = Number(book?.cgc_total ?? 0);
  const grade98 = Number(book?.cgc_98 ?? 0);
  return {
    ...sample,
    title: book?.title ?? null,
    issueNumber: book?.issue_number ?? null,
    publicationYear: book?.publication_year ?? null,
    edition: book?.edition ?? null,
    measuredCgcTotal: total,
    measuredCgc98: grade98,
    cgc98ShareOfGradedPct: total > 0 ? Number(((grade98 / total) * 100).toFixed(3)) : null,
    printRunPct: null,
    unknowns: ['issue-specific print run', 'edition production split', 'survival/active float']
      .filter((field) => (sample as any)[sampleStatusField(field)] !== 'VERIFIED'),
  };
});

const report = {
  generatedAt: new Date().toISOString(),
  methodology: 'CGC totals and CGC 9.8 counts are measured inputs. Print-run, edition, and survival percentages remain null until source-backed evidence is reviewed.',
  sampleCount: rows.length,
  eraCount: new Set(rows.map((row) => row.era)).size,
  rows,
};
await writeFile(out, `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ out, sampleCount: report.sampleCount, eraCount: report.eraCount, measuredRows: rows.length }, null, 2));
