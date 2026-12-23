"use client";

import React from "react";
import Link from "next/link";

const MANUSCRIPT_SECTIONS = [
  {
    code: "CH. 01",
    title: "The Grading Arbitrage & Expected Value Playbook",
    equation: "E[Π] = Σ p_g · V_g − (P_raw + F_grade)",
    summary:
      "Why naive 9.8 − Raw − $45 subtraction fails on low-yield keys (Invincible #87 at 9.5% yield, Spider-Verse #6 at 8.3%) and how conditional Near-Mint+ census weights prevent grading traps.",
    badge: "EV Grading Engine",
  },
  {
    code: "CH. 02",
    title: "Variant & Newsstand Micro-Economics",
    equation: "P_9.8,ed = round(G_parent · α_c,e · (1 − R_e) · φ_e)",
    summary:
      "Decomposing ASM #252 (470,527 parent print run) across Direct (58%), Newsstand (42%), Canadian Price Variant (4.9%), Whitman (2.5%), and Mark Jewelers (1.5%).",
    badge: "Mispricing Score (MOS)",
  },
  {
    code: "CH. 03",
    title: "Reading the Tape: CE70, PPIX 100 & Volatility",
    equation: "SVS = P̄_9.8 · ln(1 + N_9.8) / ln(max(P_9.8, 1) + 10)",
    summary:
      "Tracking the 70 sovereign keys (CE70), 100 multi-era issues (PPIX 100), and volatility surfaces ($VPP, $VGLD, $VSLV, $VMRV) with REGIME / STRESS telemetry.",
    badge: "1,247,059 Priced Assets",
  },
  {
    code: "CH. 04",
    title: "Comic Derivatives: Options & Forward Carry",
    equation: "NAV_T = S_0 · e^((r + u − y) · T)",
    summary:
      "Institutional 3M/6M/12M futures carry curves on Action Comics #1 ($AC38), plus 30-day Call/Put catalyst pricing ($ACTC-OPT1, $FANC-OPT1, $AMAC-OPT1).",
    badge: "Live Exchange Rules",
  },
  {
    code: "APP. A",
    title: "9-Era Physical Supply & 115-Slot CGC Matrix",
    equation: "S_total,e = (1 − R_e) × (1 − D_e)",
    summary:
      "Closed-form survival across Platinum (3.50%), Golden (5.76%), Atomic (7.80%), Silver (11.20%), Bronze (23.40%), Copper (67.86%), Modern (84.64%), Independent (93.12%), and Post-Modern (97.02%).",
    badge: "341,596 SHA-256 Issues",
  },
  {
    code: "APP. B",
    title: "Exchange, Derivatives & Market-Maker Rules",
    equation: "B_max = max(0, 0.50 · P̄_9.8 − F_grade)",
    summary:
      "Complete mathematical specification for the Bin Radar max-safe-buy rule, portfolio scarcity weighting, fixed-income/sovereign debt, and automated market makers.",
    badge: "Zero-Synthetic-Data",
  },
];

export function ManuscriptPreviewSection({
  onOpenCheckout,
}: {
  onOpenCheckout: (format: string, price: string) => void;
}) {
  return (
    <section id="book-four" className="space-y-8 scroll-mt-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left 3D-Lit Luxury Hardcover Book Four Cover Showcase */}
        <div className="lg:col-span-4 flex flex-col items-center order-2 lg:order-1">
          <div
            onClick={() =>
              onOpenCheckout(
                "Book Four Hardcover Textbook Collector's Edition (All Add-Ons + 30-Day Pro Trial)",
                "$49.99"
              )
            }
            title="Click to reserve Book Four Hardcover Textbook"
            className="relative group cursor-pointer"
          >
            <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-emerald-500/30 via-[#ffd147]/25 to-cyan-400/25 blur-xl opacity-80 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="relative flex items-stretch transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.015]">
              <div className="relative w-72 sm:w-80 aspect-[2/3] rounded-l-md rounded-r-xl overflow-hidden book-rim-gold shadow-[0_28px_65px_rgba(0,0,0,0.92)] bg-[#060c1a]">
                <img
                  src="/brand/panel-profits-book-two-cover.jpg"
                  alt="Panel Profits: Quantitative Supply Physics & Exchange Simulation Manual by Gregory D. Goyins — Book Four Hardcover"
                  className="w-full h-full object-cover block brightness-90 contrast-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030914]/90 via-[#030914]/25 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-4 right-4 text-center space-y-1 pointer-events-none">
                  <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-emerald-300 font-bold">
                    Volume IV &bull; Operational Manual
                  </div>
                  <div className="text-sm font-serif font-bold text-white leading-snug">
                    Quantitative Supply Physics &amp; Exchange Simulation
                  </div>
                </div>
                <div className="absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/55 via-white/10 to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12] opacity-60 group-hover:opacity-90 transition-opacity pointer-events-none" />
              </div>
              <div
                className="w-2.5 my-1.5 rounded-r-sm shrink-0 shadow-inner"
                style={{
                  background:
                    "repeating-linear-gradient(90deg, #e7d9b9 0px, #cbb992 1px, #f4ead2 2px)",
                }}
              />
            </div>

            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest text-emerald-200">
              <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-emerald-400/50">
                Digital $9.99
              </span>
              <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-[#00ff66]/50 text-[#8affb8]">
                Paperback $19.99
              </span>
              <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-[#ffd147]/70 text-[#ffe066]">
                Hardcover $49.99
              </span>
            </div>
          </div>
        </div>

        {/* Right Book Four Overview & Checkout */}
        <div className="lg:col-span-8 order-1 lg:order-2">
          <div className="p-6 md:p-8 rounded-2xl bg-[#050d1a]/80 backdrop-blur-2xl book-rim-gold space-y-5">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-emerald-950/70 border border-emerald-400/65 text-emerald-300 text-[11px] font-mono tracking-widest uppercase">
              <span>◆</span> BOOK FOUR BY GREGORY D. GOYINS // QUANTITATIVE SUPPLY PHYSICS &amp; EXCHANGE MANUAL
            </div>

            <h2 className="text-2xl md:text-4xl font-light text-white tracking-wide uppercase leading-tight drop-shadow-lg">
              Panel Profits:{" "}
              <span className="text-emerald-300 font-normal">
                Quantitative Supply Physics &amp; Exchange Simulation Manual
              </span>
            </h2>

            <p className="text-slate-100 text-sm md:text-base leading-relaxed font-light">
              Where <strong className="text-[#ffe066]">Book One</strong> establishes The Room Test,{" "}
              <strong className="text-cyan-300">Book Two</strong> builds the persistent financial civilization, and{" "}
              <strong className="text-purple-300">Book Three</strong> codifies the 4D hedonic surface and training exchange rules,{" "}
              <strong className="text-emerald-300 font-medium">Book Four</strong> brings the entire architecture down to the physical paper itself. Spanning{" "}
              <strong className="text-white">Chapters 1–4 and Appendices A &amp; B across 341,596 cataloged issues</strong>, it documents the nine-era two-stage attrition identity, distribution-channel multipliers (Newsstand, CPV, Mark Jewelers), the 115-slot CGC Census tensor, EV grading simulations, and live Black–Scholes derivatives kernels.
            </p>

            {/* Instant Digital Purchase Bar */}
            <div className="p-4 rounded-xl bg-[#040914]/85 border border-emerald-400/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold">
                  Book Four Digital Edition &bull; PDF + EPUB + Kindle + 6 Free Bonus Packs
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-white flex items-baseline gap-2.5 mt-0.5">
                  <span>$9.99</span>
                  <span className="text-xs font-mono line-through text-slate-400 font-normal">
                    $24.99
                  </span>
                  <span className="text-[10px] font-mono text-[#8affb8] font-bold bg-emerald-950/70 px-2 py-0.5 rounded border border-[#00ff66]/55">
                    60% OFF LAUNCH + 6 BONUSES
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenCheckout(
                    "Book Four Digital Edition + Full Bonus Suite",
                    "$9.99"
                  )
                }
                className="px-6 py-3 rounded text-slate-950 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer hover:brightness-110 shrink-0"
                style={{
                  background:
                    "linear-gradient(90deg, #6ee7b7 0%, #34d399 55%, #059669 100%)",
                  boxShadow: "0 0 18px rgba(52, 211, 153, 0.55)",
                }}
              >
                Get Book Four Digital ($9.99)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono uppercase tracking-wider text-slate-300">
              <button
                type="button"
                onClick={() =>
                  onOpenCheckout(
                    "Book Four Annotated Study Paperback + 30-Day Pro Trial (PANELPROFITS30)",
                    "$19.99"
                  )
                }
                className="px-3.5 py-2 rounded bg-emerald-950/55 hover:bg-emerald-900/60 text-[#8affb8] border border-[#00ff66]/50 transition-colors cursor-pointer font-semibold"
              >
                Annotated Paperback ($19.99 &bull; +30-Day Pro Trial)
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenCheckout(
                    "Book Four Hardcover Textbook Collector's Edition (All Add-Ons + 30-Day Pro Trial)",
                    "$49.99"
                  )
                }
                className="px-3.5 py-2 rounded bg-amber-950/55 hover:bg-amber-900/60 text-[#ffe066] border border-[#ffd147]/55 transition-colors cursor-pointer font-semibold"
              >
                Hardcover Textbook ($49.99 &bull; All Add-Ons)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Book Four Chapter & Appendix Architecture Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-emerald-400/30">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-emerald-300">
              Inside Book Four &bull; Live 341,596-Issue Supply &amp; Simulation Engine
            </div>
            <h3 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-0.5">
              Book Four Chapter &amp; Quantitative Appendix Architecture
            </h3>
          </div>
          <span className="text-[11px] font-mono text-[#ffe066] uppercase tracking-wider">
            Chapters 1–4 + Appendices A &amp; B &bull; Trial Code: PANELPROFITS30
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MANUSCRIPT_SECTIONS.map((item) => (
            <div
              key={item.code}
              className="group p-5 rounded-xl bg-[#050c18]/80 backdrop-blur-xl border border-emerald-400/25 hover:border-emerald-300/65 flex flex-col justify-between space-y-3 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-emerald-300 font-mono text-xs font-bold uppercase tracking-widest">
                    {item.code}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-200 border border-emerald-400/35">
                    {item.badge}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-normal text-white uppercase tracking-wide group-hover:text-emerald-200 transition-colors">
                  {item.title}
                </h4>
                <div className="rounded-lg bg-black/55 border border-cyan-500/25 px-3 py-2 font-mono text-[11px] text-cyan-200 overflow-x-auto">
                  {item.equation}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed font-light">
                  {item.summary}
                </p>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                <Link
                  href="/screeners"
                  className="text-emerald-300 hover:text-emerald-200"
                >
                  Test in Live Screener &rarr;
                </Link>
                <Link
                  href="/comics/4991236"
                  className="text-slate-400 hover:text-white"
                >
                  ASM #252 Case
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
