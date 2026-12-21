import { geminiText } from "@/lib/ai/gemini-text";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { captureSource, type CapturedSource } from "@/lib/news/source-capture";

type DossierRow = {
  id: string;
  source: string;
  source_url: string | null;
  headline: string;
  author: string | null;
  summary: string | null;
  url: string;
  source_text: string | null;
  source_fetched_at: string | null;
  source_fetch_status: string;
  source_word_count: number;
  dossier_status: string;
};

const DOSSIER_VERSION = "cbse-dossier-v1";

function sourceRecord(row: DossierRow, captured: CapturedSource) {
  return [
    {
      layer: "publisher",
      name: row.source,
      url: row.url,
      status: captured.status,
      fetched_at: captured.fetchedAt,
      word_count: captured.wordCount,
      note: captured.reason || "Publisher source captured for internal verification.",
    },
    {
      layer: "feed_metadata",
      name: "Panel Profits ingestion feed",
      url: row.source_url || row.url,
      status: "captured",
      note: "Headline, author, date, summary, and source URL were ingested separately from the publisher page.",
    },
  ];
}

function promptFor(row: DossierRow, sourceText: string): string {
  return `You are the CBSE editorial desk for Panel Profits, a serious comic-history and comic-market research publication.

Create a complete original research dossier for the story below. This is not a short summary and must not contain a TL;DR, brief, executive summary, or word-count teaser. Write 1,200-2,000 words when the evidence supports it; if the evidence is thin, write less but clearly identify what is missing.

Rules:
- The publisher text is evidence, not copy. Do not reproduce its sentences or imitate its structure.
- Attribute publisher claims to the named source. Separate reported facts from CBSE analysis.
- Never invent issue numbers, creators, dates, prices, census counts, sales, chart values, character appearances, or market movements.
- If the supplied evidence does not establish a detail, write “not established in the supplied sources.”
- Do not pretend that a feed synopsis is a full article.
- Use substantial paragraphs and these exact section headings when relevant:
  Source report
  Comic history, narrative, and art context
  Issue and series details
  Wiki and continuity context
  Market data and technical interpretation
  Catalysts and risks
  Provenance and open questions
- Market and technical sections must distinguish an observed value from an interpretation. No technical signal may be claimed without dated observations.
- End with a compact “Source layers” list naming the supplied publisher source and the Panel Profits ingestion record. Do not fabricate a third source; say when independent corroboration is not present.

STORY RECORD
Source: ${row.source}
Headline: ${row.headline}
Author: ${row.author || "not supplied"}
URL: ${row.url}
Feed synopsis (metadata only): ${row.summary || "not supplied"}

CAPTURED PUBLISHER TEXT
${sourceText}
`;
}

async function captureAndSave(db: ReturnType<typeof createAdminServerClient>, row: DossierRow): Promise<CapturedSource> {
  if (row.source_text && row.source_fetch_status === "captured") {
    return {
      text: row.source_text,
      status: "captured",
      wordCount: row.source_word_count || row.source_text.split(/\s+/).length,
      fetchedAt: row.source_fetched_at || new Date().toISOString(),
    };
  }
  const captured = await captureSource(row.url);
  await db.from("pp_news_stories").update({
    source_text: captured.text,
    source_fetched_at: captured.fetchedAt,
    source_fetch_status: captured.status,
    source_word_count: captured.wordCount,
    dossier_sources: sourceRecord(row, captured),
  }).eq("id", row.id);
  return captured;
}

export async function runNewsDossiers(options: { limit?: number; force?: boolean } = {}) {
  const db = createAdminServerClient();
  const limit = Math.min(Math.max(options.limit || 8, 1), 30);
  let query = db
    .from("pp_news_stories")
    .select("id,source,source_url,headline,author,summary,url,source_text,source_fetched_at,source_fetch_status,source_word_count,dossier_status")
    .is("archived_at", null)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (!options.force) query = query.in("dossier_status", ["pending", "partial", "failed"]);
  const { data, error } = await query;
  if (error) throw new Error(`Dossier queue could not be read: ${error.message}`);

  let ready = 0;
  let partial = 0;
  let failed = 0;
  for (const row of (data || []) as DossierRow[]) {
    try {
      const captured = await captureAndSave(db, row);
      if (!captured.text) {
        partial++;
        await db.from("pp_news_stories").update({ dossier_status: "partial", dossier_version: DOSSIER_VERSION }).eq("id", row.id);
        continue;
      }
      const generated = await geminiText({ prompt: promptFor(row, captured.text), maxOutputTokens: 6500 });
      const sources = sourceRecord(row, captured);
      const { error: updateError } = await db.from("pp_news_stories").update({
        editorial_body: generated.text.trim(),
        dossier_status: "ready",
        dossier_version: DOSSIER_VERSION,
        dossier_generated_at: new Date().toISOString(),
        dossier_sources: sources,
      }).eq("id", row.id);
      if (updateError) throw updateError;
      ready++;
    } catch (error) {
      failed++;
      await db.from("pp_news_stories").update({ dossier_status: "failed", dossier_version: DOSSIER_VERSION }).eq("id", row.id);
      console.error(`[News Dossiers] ${row.id}:`, (error as Error).message);
    }
  }
  return { queued: data?.length || 0, ready, partial, failed, version: DOSSIER_VERSION };
}
