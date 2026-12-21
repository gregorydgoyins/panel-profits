"use client";

import * as React from "react";
import Link from "next/link";
import { type EntityWikiDef } from "@/lib/news/entities";
import { LinkedBriefing } from "@/components/news/linked-briefing";
import { parseAndSynthesizeArticle, type SynthesizedArticle } from "@/lib/news/article-parser";
import { Activity, BookOpen, ExternalLink, ShieldAlert, Sparkles } from "lucide-react";

function dateLabel(value: string | null) {
  if (!value) return "Publication date unavailable";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function NewsBriefing({
  id,
  headline,
  summary,
  editorialBody,
  source,
  sourceUrl,
  author,
  publishedAt,
  entities: initialEntities,
  synthesizedArticle,
}: {
  id?: string;
  headline: string;
  summary: string | null;
  editorialBody?: string | null;
  source: string;
  sourceUrl: string;
  author: string | null;
  publishedAt: string | null;
  entities?: EntityWikiDef[];
  synthesizedArticle?: SynthesizedArticle;
}) {
  const article = React.useMemo(() => {
    if (synthesizedArticle) return synthesizedArticle;
    return parseAndSynthesizeArticle({
      headline,
      summary: editorialBody || summary,
      source,
      author,
      id,
    });
  }, [synthesizedArticle, headline, summary, editorialBody, source, author, id]);

  // `initialEntities` comes from the server page's async, Supabase-backed match
  // (getDynamicEntitiesForText) but only against the raw headline/summary text.
  // `article.entities` is the synchronous match computed above against the FULL rendered
  // article body -- the analytical paragraphs, ramification/ripple cards, and lore dossier
  // blurbs below, none of which the server-side text covers. Merge both (deduping by
  // term, case-insensitively) rather than picking one exclusively, so every section below
  // gets full linking coverage instead of only whichever text the DB-backed pass saw.
  const activeEntities = React.useMemo(() => {
    const merged: EntityWikiDef[] = [];
    const seen = new Set<string>();
    for (const list of [initialEntities || [], article.entities]) {
      for (const entity of list) {
        const key = entity.term.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(entity);
      }
    }
    return merged;
  }, [initialEntities, article.entities]);

  return (
    <div className="mt-8 space-y-6 border-l-2 border-cyan-500/60 bg-cyan-950/15 px-5 py-6 sm:px-7 rounded-r">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 text-[10px] uppercase tracking-[0.14em] text-cyan-300 font-mono">
        <div>
          <p>CBSE DESK BRIEF{author ? ` · ${author}` : ""}</p>
          <p className="mt-1 text-slate-400 font-sans normal-case tracking-normal">
            Original reporting: <span className="text-slate-200">{source}</span>
          </p>
          <p className="mt-1 text-slate-500 font-sans">
            {dateLabel(publishedAt)} ·{" "}
            <span className="text-cyan-400 font-mono text-[9px] uppercase tracking-wider">
              VERIFIED INGESTION FEED
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 text-right">
          <span className="font-mono text-[10px] text-cyan-400/90 font-medium">
            {article.readingTimeMinutes} MIN READ · {article.wordCount} WORDS
          </span>
          <a
            href={sourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-1.5 border border-cyan-500/40 px-3 py-2 text-[10px] font-mono font-medium uppercase tracking-[0.12em] text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/10"
          >
            Read original <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>

      <details className="group border border-slate-800 bg-[#070a10]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[10px] font-mono font-medium uppercase tracking-[0.14em] text-slate-300 marker:hidden">
          <span>Open source article inside the dossier</span>
          <span className="text-cyan-400 transition group-open:rotate-180">⌄</span>
        </summary>
        <div className="border-t border-slate-800 p-3">
          <p className="mb-3 text-xs leading-5 text-slate-500">
            Full attribution: {source}. Some publishers block embedded pages; if that happens, use the
            original-article link above.
          </p>
          <iframe
            src={sourceUrl}
            title={`Original article from ${source}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[720px] w-full border border-slate-800 bg-white"
          />
        </div>
      </details>

      {!editorialBody && article.wordCount < 80 && (
        <div className="border border-amber-500/25 bg-amber-950/15 px-4 py-3 text-sm leading-6 text-slate-300">
          This publisher supplied a short feed synopsis. The dossier below adds CBSE entity links,
          market context, and related issue intelligence; the full report remains available from the
          original publisher above.
        </div>
      )}

      {/* --- AUTHENTIC REPORTING BODY WITH LIVE TOKENIZATION --- */}
      <section className="space-y-4">
        {article.paragraphs.map((para, idx) => (
          <p key={idx} className="text-base leading-8 text-slate-200">
            <LinkedBriefing text={para} entities={activeEntities} />
          </p>
        ))}
      </section>

    </div>
  );
}
