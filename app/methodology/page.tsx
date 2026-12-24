import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  Compass,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { FourVolumeLibraryCta } from "@/components/book/FourVolumeLibraryCta";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "12-Section Quantitative Methodology & Treatise Blueprint | Panel Profits",
    description:
      "Complete 12-section specification covering the nine-era physical attrition model, edition channel multipliers, 115-slot CGC census matrix, EV grading, autonomous market microstructure, derivatives carry, and SHA-256 epistemic provenance.",
  };
}

const NINE_ERA_ROWS = [
  { era: "Platinum", span: "< 1938", r: "0.65", d: "0.90", s: "3.50%", phi: "0.0005" },
  { era: "Golden", span: "1938–1945", r: "0.28", d: "0.92", s: "5.76%", phi: "0.0010" },
  { era: "Atomic", span: "1946–1955", r: "0.35", d: "0.88", s: "7.80%", phi: "0.0015" },
  { era: "Silver", span: "1956–1969", r: "0.44", d: "0.80", s: "11.20%", phi: "0.0035" },
  { era: "Bronze", span: "1970–1983", r: "0.48", d: "0.55", s: "23.40%", phi: "0.0250" },
  { era: "Copper", span: "1984–1991", r: "0.22", d: "0.13", s: "67.86%", phi: "0.1400" },
  { era: "Modern", span: "1992–2001", r: "0.08", d: "0.08", s: "84.64%", phi: "0.3800" },
  { era: "Independent", span: "2002–2016", r: "0.03", d: "0.04", s: "93.12%", phi: "0.4800" },
  { era: "Post-Modern", span: "2017–Present", r: "0.01", d: "0.02", s: "97.02%", phi: "0.5500" },
];

const CHANNEL_ROWS = [
  { regime: "Pre-Direct Market", years: "< 1973", newsstand: "100.0%", direct: "0.0%" },
  { regime: "Bronze Age", years: "1973–1983", newsstand: "65.0%", direct: "35.0%" },
  { regime: "Early Copper Age", years: "1984–1986", newsstand: "42.0%", direct: "58.0%" },
  { regime: "Late Copper Age", years: "1987–1991", newsstand: "20.0%", direct: "80.0%" },
  { regime: "Modern Era", years: "1992–2001", newsstand: "8.0%", direct: "92.0%" },
  { regime: "Independent / Post-Modern", years: "2002–Present", newsstand: "2.0%", direct: "98.0%" },
];

const TOC_ITEMS = [
  { id: "sec-1", num: "I", label: "Nine-Era History" },
  { id: "sec-2", num: "II", label: "Two-Stage Attrition" },
  { id: "sec-3", num: "III", label: "Channel Multipliers" },
  { id: "sec-4", num: "IV", label: "Third-Party Assaying" },
  { id: "sec-5", num: "V", label: "115-Slot CGC Matrix" },
  { id: "sec-6", num: "VI", label: "FMV & Friction" },
  { id: "sec-7", num: "VII", label: "EV Grading & B_max" },
  { id: "sec-8", num: "VIII", label: "SVS & Indices" },
  { id: "sec-9", num: "IX", label: "25-Firm Microstructure" },
  { id: "sec-10", num: "X", label: "Derivatives & Carry" },
  { id: "sec-11", num: "XI", label: "Portfolio Scarcity" },
  { id: "sec-12", num: "XII", label: "Epistemic Provenance" },
];

export default function MethodologyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "Panel Profits 12-Section Institutional Methodology & Treatise Blueprint",
    description:
      "Plain-English and quantitative specification of nine-era physical survival, 115-slot CGC census decomposition, EV grading, autonomous market microstructure, derivatives carry, and SHA-256 epistemic provenance.",
    author: {
      "@type": "Person",
      name: "Gregory D. Goyins",
    },
    publisher: {
      "@type": "Organization",
      name: "Panel Profits / Comic Book Stock Exchange",
    },
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10 overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="border-b border-slate-800 pb-8">
        <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-emerald-300">
          12-Section Institutional Blueprint · Books I–IV
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-black tracking-tight text-white">
          Panel Profits Quantitative Methodology &amp; Treatise Architecture
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300">
          Every supply tear sheet, scarcity tier, and trading rule on Panel Profits traces back to four books of historical research and market engineering across 341,596 cataloged comic issues and 13.77 million CGC census cells. Each section below explains how the market works in plain English first—followed by the exact underlying rules inside &quot;Under the Hood.&quot;
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/screeners"
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-xs font-mono font-semibold text-emerald-300 hover:bg-emerald-950/70 transition-colors"
          >
            <BarChart3 className="h-3.5 w-3.5" /> Open Supply Screeners <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/bin-radar"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-4 py-2 text-xs font-mono font-semibold text-cyan-300 hover:bg-cyan-950/70 transition-colors"
          >
            Show &amp; Bin Radar
          </Link>
          <Link
            href="/portfolio-audit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-950/40 px-4 py-2 text-xs font-mono font-semibold text-purple-300 hover:bg-purple-950/70 transition-colors"
          >
            Portfolio Scarcity Audit
          </Link>
          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/40 px-4 py-2 text-xs font-mono font-semibold text-amber-300 hover:bg-amber-950/70 transition-colors"
          >
            <BookOpen className="h-3.5 w-3.5" /> Acquire the 4-Book Library
          </Link>
        </div>
      </header>

      {/* Sticky Responsive Table of Contents */}
      <nav
        aria-label="Methodology sections"
        className="sticky top-2 z-20 rounded-xl border border-slate-800 bg-[#080B12]/95 backdrop-blur-md p-3 shadow-xl"
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-[11px] font-mono">
          <span className="shrink-0 inline-flex items-center gap-1 text-emerald-400 font-bold pr-2 border-r border-slate-800">
            <Compass className="h-3.5 w-3.5" /> SECTIONS
          </span>
          {TOC_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="shrink-0 rounded border border-slate-800 bg-[#0E131D] px-2.5 py-1 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-200 transition-colors"
            >
              <strong className="text-emerald-400 mr-1">{item.num}.</strong>
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Section I */}
      <section id="sec-1" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-white">
            I. Nine-Era Historical Taxonomy &amp; Cultural Stewardship
          </h2>
          <span className="rounded border border-amber-500/40 bg-amber-950/30 px-2.5 py-0.5 text-[10px] font-mono text-amber-300">
            BOOK I · HISTORY &amp; STEWARDSHIP
          </span>
        </div>
        <div className="rounded-lg border border-amber-500/25 bg-amber-950/10 p-4 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-semibold">
            What This Means in Practice
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            Comic books cannot be lumped into a single century-wide market. Pre-1938 Platinum strip reprints, WWII-era Golden Age heroes, post-war Atomic horror/crime books purged during the 1954 Senate hearings, 1960s Silver Age newsstands, and 1990s polybagged speculator runs each lived under radically different printing paper, retail distribution, and collector preservation habits. Grouping all 341,596 issues into nine distinct eras prevents modern survival rates from distorting vintage scarcity.
          </p>
        </div>
        <details className="rounded-lg border border-slate-800 bg-[#070A10] p-3.5 text-xs text-slate-400">
          <summary className="cursor-pointer font-mono uppercase tracking-wider text-emerald-300 hover:text-emerald-200">
            Under the Hood (Nine Publishing Regimes)
          </summary>
          <p className="mt-2 font-mono text-slate-300">
            Platinum (&lt;1938) · Golden (1938–1945) · Atomic (1946–1955) · Silver (1956–1969) · Bronze (1970–1983) · Copper (1984–1991) · Modern (1992–2001) · Independent (2002–2016) · Post-Modern (2017–Present).
          </p>
        </details>
        <Link href="/learn/nine-era-physical-survival" className="inline-block text-xs font-mono text-emerald-300 hover:underline">
          Take Module 1: Nine-Era Physical Survival →
        </Link>
      </section>

      {/* Section II */}
      <section id="sec-2" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-400" />
            <h2 className="text-xl font-bold text-white">
              II. Two-Stage Physical Attrition &amp; Distributor Return Mechanics
            </h2>
          </div>
          <span className="rounded border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-0.5 text-[10px] font-mono text-emerald-300">
            BOOKS I &amp; IV
          </span>
        </div>
        <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 p-4 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
            What This Means in Practice
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            For the first thirty-five years of comic publishing, unsold newsstand copies had their top covers ripped off for distributor credit and the remaining pages pulped—while copies that actually sold were read by kids, stuffed in pockets, and tossed during moves or wartime paper drives. Beginning in 1973, Phil Seuling&apos;s Direct Market let specialty comic shops buy issues non-returnable, eliminating distributor pulping for Direct editions and creating a permanent survival gap between Direct and Newsstand copies of the same issue.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono tabular-nums">
            <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2.5 px-3">Era</th>
                <th className="py-2.5 px-3">Years</th>
                <th className="py-2.5 px-3 text-right">Return Share</th>
                <th className="py-2.5 px-3 text-right">Household Attrition</th>
                <th className="py-2.5 px-3 text-right">Newsstand Survival</th>
                <th className="py-2.5 px-3 text-right">9.8 Prior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {NINE_ERA_ROWS.map((row) => (
                <tr key={row.era} className="hover:bg-slate-900/40">
                  <td className="py-2.5 px-3 font-semibold text-white">{row.era}</td>
                  <td className="py-2.5 px-3 text-slate-400">{row.span}</td>
                  <td className="py-2.5 px-3 text-right text-slate-300">{row.r}</td>
                  <td className="py-2.5 px-3 text-right text-slate-300">{row.d}</td>
                  <td className="py-2.5 px-3 text-right text-emerald-300 font-bold">{row.s}</td>
                  <td className="py-2.5 px-3 text-right text-cyan-300">{row.phi}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <details className="rounded-lg border border-slate-800 bg-[#070A10] p-3.5 text-xs text-slate-400">
          <summary className="cursor-pointer font-mono uppercase tracking-wider text-emerald-300 hover:text-emerald-200">
            Under the Hood (Two-Stage Survival Formula)
          </summary>
          <p className="mt-2 font-mono text-emerald-200">
            Total Survival = (1 - Wholesale Return Share) × (1 - Household Attrition Share) | For Direct Market (1973+): Wholesale Return Share = 0.00
          </p>
        </details>
      </section>

      {/* Section III */}
      <section id="sec-3" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">
              III. Edition Channel Multipliers &amp; Micro-Float Partitioning
            </h2>
          </div>
          <span className="rounded border border-cyan-500/40 bg-cyan-950/30 px-2.5 py-0.5 text-[10px] font-mono text-cyan-300">
            BOOKS I &amp; IV
          </span>
        </div>
        <div className="rounded-lg border border-cyan-500/25 bg-cyan-950/15 p-4 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-semibold">
            What This Means in Practice
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            Two copies with the exact same cover art and issue number can have 20× to 40× different physical scarcity depending on where they were sold. Assigning a scarce Canadian Price Variant (4.9% of print run), Whitman multi-pack (2.5%), or Mark Jewelers military-base insert (1.5%) the entire parent print run massively overstates supply—because those micro-channels went into rougher, non-collector environments while Direct Market copies went straight into Mylar.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono tabular-nums">
            <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2 px-3">Distribution Regime</th>
                <th className="py-2 px-3">Years</th>
                <th className="py-2 px-3 text-right">US Newsstand Share</th>
                <th className="py-2 px-3 text-right">Direct Market Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {CHANNEL_ROWS.map((row) => (
                <tr key={row.regime} className="hover:bg-slate-900/40">
                  <td className="py-2 px-3 text-white font-semibold">{row.regime}</td>
                  <td className="py-2 px-3 text-slate-400">{row.years}</td>
                  <td className="py-2 px-3 text-right text-cyan-300">{row.newsstand}</td>
                  <td className="py-2 px-3 text-right text-emerald-300">{row.direct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <details className="rounded-lg border border-slate-800 bg-[#070A10] p-3.5 text-xs text-slate-400">
          <summary className="cursor-pointer font-mono uppercase tracking-wider text-emerald-300 hover:text-emerald-200">
            Under the Hood (Edition Allocation &amp; MOS)
          </summary>
          <p className="mt-2 font-mono text-emerald-200">
            Allocated Print Run = round(Parent Print Run × Channel Share) | Specialty Shares: CPV = 4.9%, Whitman = 2.5%, Mark Jewelers = 1.5%
          </p>
        </details>
        <Link href="/market/canadian-price-variants" className="inline-block text-xs font-mono text-cyan-300 hover:underline">
          Inspect Live CPV &amp; Newsstand Multipliers →
        </Link>
      </section>

      {/* Section IV & V */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section id="sec-4" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              IV. Third-Party Assaying &amp; Information Asymmetry
            </h2>
            <span className="rounded border border-amber-500/40 bg-amber-950/30 px-2 py-0.5 text-[10px] font-mono text-amber-300">
              BOOKS I &amp; II
            </span>
          </div>
          <div className="rounded-lg border border-amber-500/25 bg-amber-950/10 p-3.5 space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-semibold">
              What This Means in Practice
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              As explored in Book I&apos;s Prologue and Book II, raw comics suffer from George Akerlof&apos;s &quot;market for lemons&quot;: online buyers discount ungraded books because hidden color-touch, trimming, or micro-creases are impossible to verify through a screen. Third-party encapsulation (CGC/CBCS) acts as standardized quality assaying—resolving buyer distrust, separating restoration status, and tightening secondary-market spreads.
            </p>
          </div>
          <Link href="/learn/thin-market-microstructure" className="inline-block text-xs font-mono text-amber-300 hover:underline">
            Study Module 11: Thin-Market Microstructure →
          </Link>
        </section>

        <section id="sec-5" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-amber-400" />
              <h2 className="text-lg font-bold text-white">
                V. The 115-Slot CGC Census Matrix &amp; Latent Pools
              </h2>
            </div>
            <span className="rounded border border-emerald-500/40 bg-emerald-950/30 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
              BOOK IV
            </span>
          </div>
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/10 p-3.5 space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
              What This Means in Practice
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              A headline &quot;total graded&quot; count mixes unrestored Universal Blue labels with Signature Series, Restored, Qualified (missing coupons/stamps), and Conserved slabs. Mapping 23 grades × 5 labels (115 slots) reveals true unrestored 9.8 difficulty—and compares existing 9.8 slabs against the theoretical 9.8 ceiling to see if raw 9.8s are still waiting in longboxes.
            </p>
          </div>
          <details className="rounded-lg border border-slate-800 bg-[#070A10] p-3 text-xs text-slate-400">
            <summary className="cursor-pointer font-mono uppercase tracking-wider text-emerald-300">
              Under the Hood (Empirical Yield &amp; Latent Pool)
            </summary>
            <p className="mt-2 font-mono text-emerald-200">
              Empirical 9.8 Yield = CGC 9.8 Count / Universal Graded Total (when Universal ≥ 20) | Latent 9.8 Pool = max(0, Theoretical 9.8 Pool - Existing 9.8 Slabs)
            </p>
          </details>
        </section>
      </div>

      {/* Section VI & VII */}
      <section id="sec-6" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-white">
            VI. Grade-Stratified FMV Lattices &amp; Thin-Market Friction
          </h2>
          <span className="rounded border border-cyan-500/40 bg-cyan-950/30 px-2.5 py-0.5 text-[10px] font-mono text-cyan-300">
            BOOK II · THIN-MARKET ECONOMICS
          </span>
        </div>
        <div className="rounded-lg border border-cyan-500/25 bg-cyan-950/15 p-4 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-semibold">
            What This Means in Practice
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            Collectible markets are not frictionless stock exchanges. As Book II documents, entering and exiting a slabbed key through major auction houses involves ~20% buyer premiums, seller consignment fees, insured shipping, and wide bid-ask spreads between sporadic auction realizations. Every grade on our FMV lattice is anchored strictly to verified completed transactions for that exact grade and edition—never extrapolating a 9.8 valuation onto a raw or 8.0 holding.
          </p>
        </div>
        <Link href="/analytics" className="inline-block text-xs font-mono text-cyan-300 hover:underline">
          Inspect Live PPCF &amp; v5 Price Observations →
        </Link>
      </section>

      <section id="sec-7" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-white">
            VII. Conditional Expected Value Grading &amp; Show-Bin Walk-Away Ceilings
          </h2>
          <span className="rounded border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-0.5 text-[10px] font-mono text-emerald-300">
            BOOK IV · EV &amp; BIN RADAR
          </span>
        </div>
        <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 p-4 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
            What This Means in Practice
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            Subtracting a $45 grading fee from a 9.8 price assumes perfection every time. In reality, a single hairline spine tick drops a submission to 9.6 or 9.4—cutting slab value by half or more—while 20% auction buyer premiums and round-trip friction eat the rest. Our EV Simulator weights all four Near-Mint+ outcomes (9.8, 9.6, 9.4, 9.2), while Show &amp; Bin Radar enforces a strict walk-away ceiling of half the 9.8 price minus $45.{" "}
            <Link href="/book#book-two" className="text-amber-300 hover:underline font-mono">
              Further Reading: Panel Profits Book II ↗
            </Link>
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono tabular-nums">
            <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2 px-3">Worked EV Case Study ($150 Raw + $45 Fee)</th>
                <th className="py-2 px-3 text-right">Verified 9.8 Avg</th>
                <th className="py-2 px-3 text-right">Expected Slab Value</th>
                <th className="py-2 px-3 text-right">Expected Net Profit</th>
                <th className="py-2 px-3">Signal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              <tr>
                <td className="py-2 px-3 text-white">Invincible #1 (2003, Direct, 2410063)</td>
                <td className="py-2 px-3 text-right text-slate-300">$6,544.26</td>
                <td className="py-2 px-3 text-right text-cyan-300">$3,610.91</td>
                <td className="py-2 px-3 text-right text-emerald-300 font-bold">+$3,415.91</td>
                <td className="py-2 px-3 text-emerald-400">Positive EV</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-white">Amazing Spider-Man #252 (1984, CPV, 4991236)</td>
                <td className="py-2 px-3 text-right text-slate-300">$3,279.68</td>
                <td className="py-2 px-3 text-right text-cyan-300">$1,414.11</td>
                <td className="py-2 px-3 text-right text-emerald-300 font-bold">+$1,219.11</td>
                <td className="py-2 px-3 text-emerald-400">Positive EV</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-white">Action Comics #1 (1938, Golden, 2313472)</td>
                <td className="py-2 px-3 text-right text-slate-500">—</td>
                <td className="py-2 px-3 text-right text-slate-400">$0.00</td>
                <td className="py-2 px-3 text-right text-rose-400">-$195.00</td>
                <td className="py-2 px-3 text-rose-400">No 9.8 Comp (Reject)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <details className="rounded-lg border border-slate-800 bg-[#070A10] p-3.5 text-xs text-slate-400">
          <summary className="cursor-pointer font-mono uppercase tracking-wider text-emerald-300">
            Under the Hood (EV &amp; Walk-Away Ceiling)
          </summary>
          <p className="mt-2 font-mono text-emerald-200">
            Expected Slab Value = Weighted Sum across (9.8, 9.6, 9.4, 9.2) using step-downs (1.00×, 0.48×, 0.30×, 0.20×) | Walk-Away Ceiling = max(0, 50% of Verified 9.8 Price - $45)
          </p>
        </details>
      </section>

      {/* Section VIII & IX */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section id="sec-8" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              VIII. Scarcity-Adjusted Valuation &amp; Benchmarks
            </h2>
            <span className="rounded border border-cyan-500/40 bg-cyan-950/30 px-2 py-0.5 text-[10px] font-mono text-cyan-300">
              BOOKS II &amp; IV
            </span>
          </div>
          <div className="rounded-lg border border-cyan-500/25 bg-cyan-950/15 p-3.5 space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-semibold">
              What This Means in Practice
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              A Golden Age key with 4 surviving 9.8s and a Modern key with 4,000 surviving 9.8s cannot be ranked on raw counts alone. Logarithmic scarcity scaling lets CE70 Sovereign Index, PPIX 100, and PPIX Composite compare true blue-chip strength across all nine eras fairly.
            </p>
          </div>
          <Link href="/analysis" className="inline-block text-xs font-mono text-cyan-300 hover:underline">
            Explore Clean Market Indices &amp; Cross-Era Leaders →
          </Link>
        </section>

        <section id="sec-9" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              IX. Autonomous Microstructure &amp; 25-Firm Architecture
            </h2>
            <span className="rounded border border-purple-500/40 bg-purple-950/30 px-2 py-0.5 text-[10px] font-mono text-purple-300">
              BOOK III · AUTONOMOUS FLOOR
            </span>
          </div>
          <div className="rounded-lg border border-purple-500/25 bg-purple-950/15 p-3.5 space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-purple-300 font-semibold">
              What This Means in Practice
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              Book III documents how Panel Profits operates a persistent 25-firm autonomous brokerage ecosystem (122,257 broker/client registry records). Market-maker inventory, order-book depth, and live regime telemetry (Open, Thin, Stressed, Locked) respond dynamically to verified sales velocity and news shocks.
            </p>
          </div>
          <Link href="/telemetry" className="inline-block text-xs font-mono text-purple-300 hover:underline">
            Open Live Exchange Telemetry →
          </Link>
        </section>
      </div>

      {/* Section X & XI */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section id="sec-10" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              X. Derivatives, Forward Carry &amp; Volatility Surfaces
            </h2>
            <span className="rounded border border-emerald-500/40 bg-emerald-950/30 px-2 py-0.5 text-[10px] font-mono text-emerald-300">
              BOOKS III &amp; IV
            </span>
          </div>
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 p-3.5 space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
              What This Means in Practice
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              Holding physical slabs incurs storage and insurance carry, while studio trailers and SDCC announcements create sharp event volatility. Our 30-day option chains, 3M/6M/12M futures carry curves, and volatility indices ($VPP, $VMRV, $VGLD, $VSLV) price catalyst risk and illiquidity regimes transparently.
            </p>
          </div>
          <Link href="/equities" className="inline-block text-xs font-mono text-emerald-300 hover:underline">
            Inspect Sovereign Equities &amp; Option Chains →
          </Link>
        </section>

        <section id="sec-11" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white">
              XI. Portfolio Weighted Scarcity &amp; Concentration Risk
            </h2>
            <span className="rounded border border-amber-500/40 bg-amber-950/30 px-2 py-0.5 text-[10px] font-mono text-amber-300">
              BOOK IV · PORTFOLIO SYNTHESIS
            </span>
          </div>
          <div className="rounded-lg border border-amber-500/25 bg-amber-950/15 p-3.5 space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-semibold">
              What This Means in Practice
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              Owning 500 common 1990s issues gives an illusion of diversification while exposing your capital to elastic grading-wave dilution. Portfolio Audit scores every holding from 1 to 100 based on surviving physical supply and flags over-concentration in high-pool eras.
            </p>
          </div>
          <Link href="/portfolio-audit" className="inline-block text-xs font-mono text-amber-300 hover:underline">
            Run Portfolio Scarcity Audit →
          </Link>
        </section>
      </div>

      {/* Section XII */}
      <section id="sec-12" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-white">
            XII. Epistemic Provenance, NULL Preservation &amp; SHA-256 Ledger Auditability
          </h2>
          <span className="rounded border border-purple-500/40 bg-purple-950/30 px-2.5 py-0.5 text-[10px] font-mono text-purple-300">
            BOOKS II–IV · ZERO SYNTHETIC DATA
          </span>
        </div>
        <div className="rounded-lg border border-purple-500/25 bg-purple-950/15 p-4 space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-purple-300 font-semibold">
            What This Means in Practice
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            Every print-run estimate explicitly separates Reported publisher/postal filings, Derived adjacent-series interpolations, Modeled era baselines, and Unavailable records. Missing prices remain explicitly unpriced, unrecorded CGC label breakdowns remain blank rather than fabricated zeros, and all 341,596 supply rows are verified with 64-character SHA-256 manifest digests behind strict service-role RLS boundaries.
          </p>
        </div>
        <Link href="/learn/epistemic-provenance-audit" className="inline-block text-xs font-mono text-purple-300 hover:underline">
          Take Module 12: Honest Data &amp; Provenance Auditing →
        </Link>
      </section>

      {/* Master the Full System: The 4-Volume Panel Profits Library */}
      <FourVolumeLibraryCta />
    </main>
  );
}
