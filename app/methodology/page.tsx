import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BarChart3, BookOpen, Calculator, Layers, ShieldCheck } from "lucide-react";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Quantitative Methodology & 9-Era Supply Physics | Panel Profits",
    description:
      "The closed-form nine-era physical attrition model, edition channel multipliers, 115-slot CGC census matrix, and Expected Value (EV) grading equations powering Panel Profits.",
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

export default function MethodologyPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: "Panel Profits Quantitative Methodology & Nine-Era Supply Physics",
    description:
      "Closed-form physical survival equations, 115-slot CGC census decomposition, and conditional EV grading simulation rules across 341,596 cataloged comic issues.",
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
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-slate-800 pb-8">
        <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-emerald-300">
          Quantitative Appendix &amp; Supply Engine Specification
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-black tracking-tight text-white">
          Nine-Era Physical Supply &amp; EV Grading Methodology
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300">
          Every supply tear sheet, scarcity tier, and grading arbitrage signal on Panel Profits is derived from a closed-form two-stage attrition identity across 341,596 cataloged comic issues and 12,783,975 CGC 115-slot census cells.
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
            <BookOpen className="h-3.5 w-3.5" /> Read the 4-Volume Monograph
          </Link>
        </div>
      </header>

      {/* Section I: 9-Era Attrition */}
      <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-white">
            I. Closed-Form Two-Stage Attrition Identity
          </h2>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Total physical survival for era <code className="text-emerald-300">e</code> combines wholesale newsstand return pulping (<code className="text-cyan-300">R_e</code>) and post-sale household attrition (<code className="text-cyan-300">D_e</code>):{" "}
          <code className="rounded bg-slate-900 px-2 py-0.5 text-emerald-300">
            S_total,e = (1 - R_e) × (1 - D_e)
          </code>
          . For Direct Market exclusive issues published from 1973 onward, wholesale returnability is eliminated (<code className="text-cyan-300">R_e = 0</code>), leaving only post-sale attrition.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-2.5 px-3">Era</th>
                <th className="py-2.5 px-3">Years</th>
                <th className="py-2.5 px-3 text-right">Return Rate (R_e)</th>
                <th className="py-2.5 px-3 text-right">Attrition (D_e)</th>
                <th className="py-2.5 px-3 text-right">Survival (S_total)</th>
                <th className="py-2.5 px-3 text-right">9.8 Prior (phi_e)</th>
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
      </section>

      {/* Section II & III: Edition Multipliers & EV Math */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">
              II. Edition Channel Multipliers &amp; 115-Slot CGC Matrix
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            Parent gross print runs are partitioned across Direct Market, US Newsstand, Canadian Price Variants (<code className="text-cyan-300">4.9%</code>), Mark Jewelers inserts (<code className="text-cyan-300">1.5%</code>), and Whitman multi-packs (<code className="text-cyan-300">2.5%</code>). Every issue maps 23 numeric grades (10.0 to 0.5) × 5 label classes (Universal, Signature Series, Qualified, Restored, Conserved) to compute empirical 9.8 yield and lower-bound ungraded latent supply.
          </p>
          <Link
            href="/market/canadian-price-variants"
            className="inline-block text-xs font-mono text-cyan-300 hover:underline"
          >
            Inspect CPV &amp; Newsstand Multipliers →
          </Link>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">
              III. Conditional EV Grading &amp; Bin Radar Thresholds
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            Instead of naive 9.8 price subtraction, <code className="text-amber-300">simulate_cgc_grading_ev</code> weights Near-Mint+ outcomes (9.8, 9.6, 9.4, 9.2) using each issue&apos;s empirical census distribution. Show &amp; Bin Radar enforces a conservative safe raw buy ceiling:{" "}
            <code className="rounded bg-slate-900 px-1.5 py-0.5 text-emerald-300">
              B_max = max(0, P_9.8 × 0.50 - $45)
            </code>
            .
          </p>
          <Link
            href="/market/copper-age-keys"
            className="inline-block text-xs font-mono text-amber-300 hover:underline"
          >
            Explore Copper Age Keys Hub →
          </Link>
        </section>
      </div>
    </main>
  );
}
