import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Compass, Layers, Users } from "lucide-react";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Comic Reference Encyclopedia & Canon Hub | Panel Profits",
    description:
      "Navigate Panel Profits' encyclopedic archive of comic characters, creators, issue dossiers, financial terminology, and multiverse continuity.",
  };
}

export default function EncyclopediaPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Panel Profits Comic Reference Encyclopedia",
    description:
      "Central directory for comic book characters, creators, Grand Comics Database story records, financial lexicon terms, and constellation graphs.",
  };

  const hubs = [
    {
      title: "Panel Profits Wiki & Lore Library",
      href: "/wiki",
      desc: "Search thousands of character biographies, continuity profiles, and linked catalog appearances.",
      tag: "CANON & LORE",
    },
    {
      title: "Wiki Categories & Universes",
      href: "/wiki/categories",
      desc: "Browse Marvel, DC, Image, Star Wars, Dark Horse, and independent comic universes.",
      tag: "UNIVERSES",
    },
    {
      title: "Creator Directory",
      href: "/wiki/creators",
      desc: "Explore writers, pencilers, inkers, and cover artists indexed from the Grand Comics Database.",
      tag: "CREATORS",
    },
    {
      title: "Issue & Edition Records",
      href: "/wiki/issues",
      desc: "Inspect canonical issue dossiers, first appearances, and bibliographic provenance.",
      tag: "ISSUES",
    },
    {
      title: "Market & Valuation Lexicon",
      href: "/lexicon",
      desc: "Definitions for B_max, 9.8 Grade Yield, Kyle's Lambda, VPIN toxicity, and supply physics.",
      tag: "TERMINOLOGY",
    },
    {
      title: "Constellation Relationship Graph",
      href: "/constellation",
      desc: "Interactive network graph connecting characters, creators, publishers, and key issues.",
      tag: "GRAPH",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-slate-800 pb-7">
        <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-cyan-300">
          Knowledge Architecture &amp; Bibliographic Archive
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-black tracking-tight text-white">
          Panel Profits Encyclopedia
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">
          Connect cultural canon, creator provenance, and story appearances directly to live 341,596-issue supply tear sheets and CGC census analytics.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {hubs.map((hub) => (
          <Link
            key={hub.href}
            href={hub.href}
            className="group rounded-xl border border-slate-800 bg-[#0B0E15] p-5 hover:border-cyan-500/50 transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <span className="inline-block rounded border border-cyan-500/30 bg-cyan-950/40 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
                {hub.tag}
              </span>
              <h2 className="mt-3 text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                {hub.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">{hub.desc}</p>
            </div>
            <div className="inline-flex items-center gap-1 text-xs font-mono text-cyan-400">
              <span>Explore</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </Link>
        ))}
      </div>

      <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-emerald-300">
            <Layers className="h-4 w-4" />
            <span>Cross-Reference Supply Physics</span>
          </div>
          <p className="text-sm text-slate-300">
            Ready to pair comic lore with physical print-run survival and 9.8 grading yields?
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/methodology"
            className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2 text-xs font-mono text-emerald-300 hover:bg-emerald-950/70"
          >
            <BookOpen className="inline h-3.5 w-3.5 mr-1" />
            Methodology
          </Link>
          <Link
            href="/people"
            className="rounded-lg border border-purple-500/40 bg-purple-950/40 px-3.5 py-2 text-xs font-mono text-purple-300 hover:bg-purple-950/70"
          >
            <Users className="inline h-3.5 w-3.5 mr-1" />
            People &amp; Talent
          </Link>
          <Link
            href="/market/copper-age-keys"
            className="rounded-lg border border-amber-500/40 bg-amber-950/40 px-3.5 py-2 text-xs font-mono text-amber-300 hover:bg-amber-950/70"
          >
            <Compass className="inline h-3.5 w-3.5 mr-1" />
            Copper Age Keys
          </Link>
        </div>
      </section>
    </main>
  );
}
