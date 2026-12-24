import Link from "next/link";
import { GraduationCap, Download, ArrowLeft, BookOpen } from "lucide-react";
import { RESEARCH_PAPERS_REGISTRY } from "@/lib/research/papers";

export const revalidate = 3600;

export const metadata = {
  title: "Scholarly Papers // Research Terminal | Panel Profits",
  description: "Peer-reviewed academic research and scholarly econometric papers on comic equity markets.",
};

export default function ScholarlyPapersPage() {
  const scholarlyPapers = RESEARCH_PAPERS_REGISTRY.filter((p) => p.category === "scholarly-paper");

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Link href="/research" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-cyan-300 hover:text-cyan-200 mb-6">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Research Terminal
      </Link>
      <header className="border-b border-slate-800 pb-7">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] text-purple-300">
          <GraduationCap className="h-4 w-4 text-purple-400" /> Research Terminal // Scholarly Papers
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-slate-100">
          Scholarly & Academic Papers
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          Peer-reviewed econometrics, census float dynamics, and academic literature on collectible asset markets and cultural IP economics.
        </p>
      </header>

      <div className="mt-8 divide-y divide-slate-800 border-y border-slate-800">
        {scholarlyPapers.map((paper) => (
          <article key={paper.id} className="p-6 bg-[#080B12] hover:bg-[#0B0F18] transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono">
              <span className="text-purple-300 font-semibold">{paper.doiOrRef}</span>
              <span>{paper.publicationDate} · {paper.institution}</span>
            </div>
            <h2 className="mt-2 text-xl font-semibold text-slate-100">
              <Link href={`/research/papers/${paper.id}`} className="hover:text-purple-300 transition-colors">
                {paper.title}
              </Link>
            </h2>
            <p className="mt-1 text-xs text-slate-400 font-mono">Authors: {paper.authors.join(", ")}</p>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">{paper.abstract}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href={`/research/papers/${paper.id}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider bg-cyan-950/60 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-900/60 transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" /> Read Full Paper →
              </Link>
              {paper.downloadUrl && (
                <a
                  href={paper.downloadUrl}
                  download
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider bg-purple-950/60 border border-purple-500/50 text-purple-300 hover:bg-purple-900/60 transition-colors"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF Scholarly Paper
                </a>
              )}
              {paper.readOnlineUrl && (
                <Link
                  href={paper.readOnlineUrl}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider bg-emerald-950/60 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/60 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Read Full Methodology Appendix ↗
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
