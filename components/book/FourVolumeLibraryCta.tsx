import Link from "next/link";
import { ArrowRight, BookOpen, Layers } from "lucide-react";

const VOLUMES = [
  {
    num: "Book I",
    href: "/book#book-one",
    title: "Sequential Art Equities",
    focus: "9-Era Comic History, Newsprint Oxidation & Physical Attrition",
    accent: "text-amber-300 border-amber-500/30 bg-amber-950/20",
  },
  {
    num: "Book II",
    href: "/book#book-two",
    title: "Persistent Financial Civilization",
    focus: "Thin-Market Friction, 20% Buyer Premiums & Grade-Stratified FMV Lattices",
    accent: "text-cyan-300 border-cyan-500/30 bg-cyan-950/20",
  },
  {
    num: "Book III",
    href: "/book#book-three",
    title: "Valuation & Game Manual",
    focus: "Autonomous Market Microstructure, 25-Firm Agent Architecture & Surveillance",
    accent: "text-purple-300 border-purple-500/30 bg-purple-950/20",
  },
  {
    num: "Book IV",
    href: "/book#book-four",
    title: "Supply Physics & Sim Manual",
    focus: "Clearinghouse Operations, Options/Futures Carry, Risk & Portfolio Synthesis",
    accent: "text-emerald-300 border-emerald-500/30 bg-emerald-950/20",
  },
];

export function FourVolumeLibraryCta() {
  return (
    <section className="rounded-xl border border-amber-500/30 bg-gradient-to-br from-[#0D111A] via-[#0B0F17] to-[#12101A] p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-amber-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Master the Full System</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white">
            The 4-Volume Panel Profits Library
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Every equation, 115-slot census model, and autonomous trading rule on ComicBookStockExchange.com is documented in full—with complete historical archives, worked derivations, and institutional blueprints—across Gregory D. Goyins&apos;s four-volume treatise.
          </p>
        </div>
        <Link
          href="/book"
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 transition-colors shadow-lg shadow-amber-500/15"
        >
          <Layers className="h-4 w-4" />
          <span>Get the 4-Book Bundle</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {VOLUMES.map((vol) => (
          <Link
            key={vol.num}
            href={vol.href}
            className="group rounded-lg border border-slate-800 bg-[#080B12] p-4 hover:border-amber-500/50 transition-colors flex flex-col justify-between gap-2"
          >
            <div>
              <span
                className={`inline-block rounded border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${vol.accent}`}
              >
                {vol.num}
              </span>
              <h3 className="mt-2 text-sm font-bold text-slate-100 group-hover:text-amber-200 transition-colors">
                {vol.title}
              </h3>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">{vol.focus}</p>
            </div>
            <span className="text-[11px] font-mono text-amber-300 group-hover:underline">
              Explore {vol.num} →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
