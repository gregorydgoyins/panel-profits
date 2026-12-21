#!/usr/bin/env node
/** Export the next research batch without assigning any unsupported values. */
import { writeFile } from 'node:fs/promises';
import process from 'node:process';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or publishable key for read-only export).');

const limit = Math.max(1, Number(process.argv[process.argv.indexOf('--limit') + 1] ?? 100));
const out = process.argv[process.argv.indexOf('--out') + 1] ?? 'research-queue-batch.json';
const db = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const { data, error } = await db
  .from('comic_research_queue')
  .select('catalog_id,title,issue_number,publication_year,edition,cgc_total,cgc_98,priority,status,next_action,evidence_count,source_group_count')
  .in('status', ['QUEUED','RESEARCHING'])
  .order('priority', { ascending: false })
  .order('cgc_total', { ascending: false })
  .limit(limit);
if (error) throw error;
await writeFile(out, `${JSON.stringify({ generatedAt: new Date().toISOString(), count: data?.length ?? 0, methodology: 'CGC is the measured floor; print-run and edition splits require source-backed evidence or remain unresolved.', rows: data ?? [] }, null, 2)}\n`);
console.log(`Exported ${data?.length ?? 0} queue rows to ${out}`);
