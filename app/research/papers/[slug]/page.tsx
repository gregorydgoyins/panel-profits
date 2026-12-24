import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Download, FileText, Layers } from "lucide-react";
import { RESEARCH_PAPERS_REGISTRY, type ResearchPaperSection } from "@/lib/research/papers";

export const revalidate = 3600;

interface PaperDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return RESEARCH_PAPERS_REGISTRY.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: PaperDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const paper = RESEARCH_PAPERS_REGISTRY.find((p) => p.id === slug);
  if (!paper) {
    return { title: "Research Paper | Panel Profits" };
  }
  return {
    title: `${paper.title} | Panel Profits Research`,
    description: paper.abstract,
  };
}

function defaultSectionsForPaper(
  paper: (typeof RESEARCH_PAPERS_REGISTRY)[number]
): ResearchPaperSection[] {
  if (paper.sections && paper.sections.length > 0) return paper.sections;
  return [
    {
      heading: "1. Empirical Warehouse Scope & Provenance",
      body: `This study is grounded in Panel Profits' canonical valuation clearinghouse (3,276,986 canonical records), 341,596 physical supply issues modeled across nine publishing eras, and 12,783,975 CGC 115-slot census cells. Every print-run and valuation input separates REPORTED primary disclosures, DERIVED adjacent-series interpolations, and MODELED era priors—never fabricating missing prices or unrecorded grade breakdowns.`,
      equation: "S_total,e = (1 - R_e) × (1 - D_e)   |   For Direct Market (1973+): R_e = 0",
    },
    {
      heading: "2. Edition Channel Multipliers & Conditional EV Decision Rules",
      body: `Parent gross print runs are allocated across Direct Market, US Newsstand, Canadian Price Variants (4.9%), Mark Jewelers military inserts (1.5%), and Whitman multi-packs (2.5%). Submission and back-issue bin acquisition rules apply Near-Mint+ conditional census probabilities (9.8, 9.6, 9.4, 9.2) and the Show & Bin Radar ceiling B_max = max(0, 0.50 × P_9.8 - $45) alongside Cross-Era Scarcity Value Scoring (SVS).`,
      equation: "B_max = max(0, 0.50 × P_9.8 - $45)   |   L_9.8 = max(0, P_9.8 - C_9.8)",
    },
    {
      heading: "3. Applied Desk & Exchange Integration",
      body: `Practitioners can inspect live issue-level calculations in the Supply & Scarcity Tear Sheet (#supply-tear-sheet), filter opportunities in the 4-tab Supply Screeners, and audit personal holdings in the Portfolio Scarcity Audit.`,
    },
  ];
}

export default async function ResearchPaperDetailPage({ params }: PaperDetailPageProps) {
  const { slug } = await params;
  const idx = RESEARCH_PAPERS_REGISTRY.findIndex((p) => p.id === slug);
  if (idx === -1) notFound();

  const paper = RESEARCH_PAPERS_REGISTRY[idx];
  const prev = idx > 0 ? RESEARCH_PAPERS_REGISTRY[idx - 1] : null;
  const next = idx < RESEARCH_PAPERS_REGISTRY.length - 1 ? RESEARCH_PAPERS_REGISTRY[idx + 1] : null;
  const sections = defaultSectionsForPaper(paper);
  const backHref =
    paper.category === "white-paper" ? "/research/white-papers" : "/research/scholarly-papers";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: paper.title,
    description: paper.abstract,
    datePublished: paper.publicationDate,
    author: paper.authors.map((name) => ({ "@type": "Person", name })),
    publisher: { "@type": "Organization", name: paper.institution },
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 hover:text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to{" "}
          {paper.category === "white-paper" ? "White Papers" : "Scholarly Papers"}
        </Link>
        <span className="rounded border border-sky-500/40 bg-sky-950/40 px-2.5 py-0.5 text-[10px] font-mono text-sky-300">
          {paper.doiOrRef}
        </span>
      </div>

      <header className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-400">
          <FileText className="h-4 w-4" />
          <span>{paper.institution}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
          {paper.title}
        </h1>
        <p className="text-xs font-mono text-slate-400">
          Authors: {paper.authors.join(", ")} · Published {paper.publicationDate}
        </p>
      </header>

      {/* Warehouse Benchmark Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-emerald-500/30 bg-[#080C14] p-4 font-mono tabular-nums text-xs">
        <div>
          <span className="block text-[10px] uppercase text-slate-400">Canonical Warehouse</span>
          <strong className="text-base text-slate-100">3,276,986</strong>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-slate-400">Modeled Supply (9 Eras)</span>
          <strong className="text-base text-emerald-300">341,596</strong>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-slate-400">CGC 115-Slot Cells</span>
          <strong className="text-base text-cyan-300">12,783,975</strong>
        </div>
      </div>

      {/* Abstract */}
      <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-2">
        <h2 className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-semibold">
          Abstract
        </h2>
        <p className="text-sm leading-relaxed text-slate-200">{paper.abstract}</p>
      </section>

      {/* Sections */}
      <div className="space-y-5">
        {sections.map((sec, i) => (
          <section key={i} className="rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
            <h2 className="text-lg font-bold text-white">{sec.heading}</h2>
            <p className="text-sm leading-relaxed text-slate-300">{sec.body}</p>
            {sec.equation && (
              <div className="rounded-lg border border-emerald-500/30 bg-[#070A10] p-3 font-mono text-xs text-emerald-200 overflow-x-auto">
                <code>{sec.equation}</code>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Actions & Cross-Links */}
      <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
        {paper.downloadUrl && (
          <a
            href={paper.downloadUrl}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/50 bg-sky-950/60 px-3.5 py-2 text-xs font-mono text-sky-300 hover:bg-sky-900/60"
          >
            <Download className="h-3.5 w-3.5" /> Download PDF
          </a>
        )}
        <Link
          href="/methodology"
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2 text-xs font-mono text-emerald-300 hover:bg-emerald-950/70"
        >
          <BookOpen className="h-3.5 w-3.5" /> Methodology Appendix
        </Link>
        <Link
          href="/screeners"
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-3.5 py-2 text-xs font-mono text-cyan-300 hover:bg-cyan-950/70"
        >
          <Layers className="h-3.5 w-3.5" /> Supply Screeners
        </Link>
        <Link href="/bin-radar" className="text-xs font-mono text-amber-300 hover:underline px-2">
          Bin Radar ↗
        </Link>
        <Link href="/portfolio-audit" className="text-xs font-mono text-purple-300 hover:underline px-2">
          Portfolio Audit ↗
        </Link>
        <Link href="/book" className="text-xs font-mono text-slate-300 hover:underline px-2">
          The Book ↗
        </Link>
        <Link href="/podcasts" className="text-xs font-mono text-sky-300 hover:underline px-2">
          Podcasts ↗
        </Link>
      </div>

      {/* Prev / Next */}
      <nav className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-800 pt-6">
        {prev ? (
          <Link
            href={`/research/papers/${prev.id}`}
            className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0E15] px-4 py-3 text-xs hover:border-cyan-500/40"
          >
            <ArrowLeft className="h-4 w-4 text-cyan-400 shrink-0" />
            <div>
              <span className="block text-[10px] font-mono uppercase text-slate-500">Previous Paper</span>
              <span className="font-semibold text-slate-200 line-clamp-1">{prev.title}</span>
            </div>
          </Link>
        ) : (
          <div />
        )}
        {next && (
          <Link
            href={`/research/papers/${next.id}`}
            className="flex items-center justify-end gap-2 rounded-lg border border-slate-800 bg-[#0B0E15] px-4 py-3 text-xs text-right hover:border-emerald-500/40"
          >
            <div>
              <span className="block text-[10px] font-mono uppercase text-slate-500">Next Paper</span>
              <span className="font-semibold text-emerald-300 line-clamp-1">{next.title}</span>
            </div>
            <ArrowRight className="h-4 w-4 text-emerald-400 shrink-0" />
          </Link>
        )}
      </nav>
    </main>
  );
}
