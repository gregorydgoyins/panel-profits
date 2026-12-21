"use client";

import * as React from "react";
import Link from "next/link";
import { type EntityWikiDef } from "@/lib/news/entities";
import { LinkedBriefing } from "@/components/news/linked-briefing";
import { parseAndSynthesizeArticle, type SynthesizedArticle } from "@/lib/news/article-parser";
import { Activity, BookOpen, ExternalLink, ShieldAlert, Sparkles } from "lucide-react";
import type { CatalystAnalysis } from "@/lib/news/catalyst";
import type { RelatedDossiersResult } from "@/lib/news/related-dossiers";
import { CatalystKeyRail } from "@/components/news/CatalystKeyRail";
import { MarketReactionCard } from "@/components/news/MarketReactionCard";
import { RelatedDossiersRail } from "@/components/news/RelatedDossiersRail";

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
  sourceFetchStatus,
  sourceWordCount,
  dossierStatus,
  dossierGeneratedAt,
  dossierSources,
  entities: initialEntities,
  synthesizedArticle,
  catalyst,
  relatedDossiers,
}: {
  id?: string;
  headline: string;
  summary: string | null;
  editorialBody?: string | null;
  source: string;
  sourceUrl: string;
  author: string | null;
  publishedAt: string | null;
  sourceFetchStatus?: string | null;
  sourceWordCount?: number;
  dossierStatus?: string | null;
  dossierGeneratedAt?: string | null;
  dossierSources?: Array<Record<string, unknown>>;
  entities?: EntityWikiDef[];
  synthesizedArticle?: SynthesizedArticle;
  catalyst: CatalystAnalysis;
  relatedDossiers: RelatedDossiersResult;
}) {
  const [activeTab, setActiveTab] = React.useState("analysis");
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
          <p>CBSE RESEARCH DOSSIER{author ? ` · ${author}` : ""}</p>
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

      <div className="border border-slate-800 bg-[#070a10]">
        <div className="flex gap-1 overflow-x-auto border-b border-slate-800 p-2" role="tablist" aria-label="Research dossier sections">
          {[
            ["claims", "Source & Claims"],
            ["analysis", "CBSE Analysis"],
            ["issues", "Issue Details"],
            ["wiki", "Wiki / Fandom"],
            ["market", "Market Data"],
            ["technicals", "Technicals"],
            ["catalysts", "Catalysts & Risks"],
            ["provenance", "Provenance"],
            ["source", "Original Source"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={activeTab === value}
              onClick={() => setActiveTab(value)}
              className={`shrink-0 border px-3 py-2 text-[10px] font-mono uppercase tracking-wider transition ${
                activeTab === value
                  ? "border-cyan-400/70 bg-cyan-950/40 text-cyan-200"
                  : "border-transparent text-slate-500 hover:border-slate-700 hover:text-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-6" role="tabpanel">
          {activeTab === "claims" && (
            <div className="space-y-4 text-sm leading-7 text-slate-300">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-300">Verified source record</p>
              <dl className="grid gap-3 border-y border-slate-800 py-4 sm:grid-cols-2">
                <div><dt className="text-[10px] uppercase tracking-wider text-slate-500">Source</dt><dd>{source}</dd></div>
                <div><dt className="text-[10px] uppercase tracking-wider text-slate-500">Author</dt><dd>{author || "Not supplied"}</dd></div>
                <div><dt className="text-[10px] uppercase tracking-wider text-slate-500">Published</dt><dd>{dateLabel(publishedAt)}</dd></div>
                <div><dt className="text-[10px] uppercase tracking-wider text-slate-500">Source capture</dt><dd>{sourceFetchStatus === "captured" ? `Captured · ${sourceWordCount || 0} words` : `Not captured · ${sourceFetchStatus || "pending"}`}</dd></div>
                <div><dt className="text-[10px] uppercase tracking-wider text-slate-500">Dossier status</dt><dd>{dossierStatus || "pending"}{dossierGeneratedAt ? ` · ${dateLabel(dossierGeneratedAt)}` : ""}</dd></div>
              </dl>
              <p>The source facts, CBSE interpretation, linked issue records, and market evidence are kept distinct so readers can audit the reasoning instead of treating analysis as publisher reporting.</p>
            </div>
          )}

          {activeTab === "analysis" && (
            <section className="space-y-4">
              {article.paragraphs.map((para, idx) => (
                <p key={idx} className="text-base leading-8 text-slate-200"><LinkedBriefing text={para} entities={activeEntities} /></p>
              ))}
            </section>
          )}

          {activeTab === "issues" && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {catalyst.affectedComics.map((comic) => (
                  <div key={comic.title} className="border border-slate-800 bg-[#0b0f17] p-4">
                    <p className="font-mono text-xs text-cyan-300">{comic.ticker}</p>
                    <h3 className="mt-2 text-sm font-semibold text-slate-200">{comic.series} #{comic.issueNumber}</h3>
                    <p className="mt-2 text-xs leading-6 text-slate-400">{comic.keySignificance}</p>
                  </div>
                ))}
              </div>
              <RelatedDossiersRail data={relatedDossiers} />
            </div>
          )}

          {activeTab === "wiki" && <RelatedDossiersRail data={relatedDossiers} />}
          {activeTab === "market" && <MarketReactionCard catalyst={catalyst} storyTitle={headline} />}
          {activeTab === "technicals" && (
            <div className="space-y-4">
              <p className="text-sm leading-7 text-slate-300">Technical indicators are shown only when dated observations support them. Missing observations remain explicitly marked; no trend is invented from a single price reference.</p>
              <MarketReactionCard catalyst={catalyst} storyTitle={headline} />
            </div>
          )}
          {activeTab === "catalysts" && <CatalystKeyRail analysis={catalyst} />}
          {activeTab === "provenance" && (
            <div className="space-y-3 text-sm text-slate-300">
              {[
                [source, "Primary publisher report", sourceUrl],
                ["Investor wiki / fandom index", "Character, continuity, creator, and debut records", null],
                ["ComicBase / GPA / CGC / internal market records", "Prices, guides, census, sales, and timestamps", null],
              ].map(([name, detail, href]) => (
                <div key={name} className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 py-3">
                  <div><p className="font-medium text-slate-200">{name}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div>
                  {href && <a className="text-xs text-cyan-300 hover:text-cyan-200" href={href} target="_blank" rel="noreferrer noopener">Open source ↗</a>}
                </div>
              ))}
              <div className="border-t border-slate-800 pt-4 text-xs leading-6 text-slate-400">
                <p className="font-mono uppercase tracking-wider text-cyan-300">Pipeline record</p>
                <p className="mt-2">Status: {dossierStatus || "pending"}. Source capture: {sourceFetchStatus || "pending"}. The dossier generator uses only captured evidence and marks unavailable layers instead of filling them with guesses.</p>
                {dossierSources && dossierSources.length > 0 && <p className="mt-2">Recorded source layers: {dossierSources.length}.</p>}
              </div>
            </div>
          )}
          {activeTab === "source" && (
            <div>
              <p className="mb-3 text-xs leading-5 text-slate-500">Full attribution: {source}. Some publishers block embedded pages; the source link remains authoritative when framing is blocked.</p>
              <iframe src={sourceUrl} title={`Original article from ${source}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-[720px] w-full border border-slate-800 bg-white" />
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
