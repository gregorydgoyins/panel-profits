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
    badge: "30-Day Pro Trial on $19.99+ Tiers",
  },
  {
    code: "CH. 02",
    title: "Variant & Newsstand Micro-Economics",
    equation: "P_9.8,ed = round(G_parent · α_c,e · (1 − R_e) · φ_e)",
    summary:
      "Decomposing ASM #252 (470,527 parent print run) across Direct (58%), Newsstand (42%), Canadian Price Variant (4.9%), Whitman (2.5%), and Mark Jewelers (1.5%).",
    badge: "Edition Mispricing Score (MOS)",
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
    equation: "NAV_T = S_0 · e^(r · T)",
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
    badge: "341,596 SHA-256 Verified Issues",
  },
  {
    code: "APP. B",
    title: "Exchange, Derivatives & Market-Maker Rules",
    equation: "B_max = max(0, 0.50 · P̄_9.8 − F_grade)",
    summary:
      "Complete mathematical specification for the Bin Radar max-safe-buy rule, portfolio scarcity weighting, fixed-income/sovereign debt, and automated market makers.",
    badge: "Zero-Synthetic-Data Covenant",
  },
];

export function ManuscriptPreviewSection({
  onOpenCheckout,
}: {
  onOpenCheckout: (format: string, price: string) => void;
}) {
  return (
    <section
      id="book-four"
      className="max-w-7xl mx-auto px-6 py-14 scroll-mt-20"
    >
      <div className="rounded-3xl border border-[#ffd147]/35 bg-[#050a14]/85 backdrop-blur-2xl p-6 sm:p-10 shadow-2xl space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#ffd147] font-bold">
              Book Four &bull; Quantitative Supply Physics &amp; Exchange Simulation Manual
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
              Panel Profits: Quantitative Supply Physics &amp; Exchange Simulation Manual
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-2 leading-relaxed">
              Compiled from Chapters 1–4 and Appendices A–B (`docs/BOOK_04_QUANTITATIVE_EXCHANGE_MANUAL.md`). Every equation powers the live Panel Profits v5 engine. Choose the{" "}
              <strong className="text-[#ffd147]">$19.99 Complete Quantitative Edition</strong> or{" "}
              <strong className="text-cyan-300">$49.99 Collector&apos;s Hardcover Bundle</strong> to unlock an automatic 30-day Panel Profits Pro trial (`PANELPROFITS30`).
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenCheckout(
                  "Book Four Digital Edition (Supply Physics & Exchange Manual)",
                  "$9.99"
                )
              }
              className="px-4 py-2 rounded-lg border border-emerald-400/50 bg-emerald-950/50 text-emerald-200 font-mono text-xs font-bold uppercase tracking-wider hover:bg-emerald-900/60 cursor-pointer"
            >
              Digital ($9.99)
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenCheckout(
                  "Book Four Complete Quantitative Edition + 30-Day Pro Trial",
                  "$19.99"
                )
              }
              className="px-4 py-2 rounded-lg bg-[#ffd147] text-slate-950 font-mono text-xs font-bold uppercase tracking-wider hover:brightness-110 cursor-pointer"
            >
              Quantitative Edition ($19.99)
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenCheckout(
                  "Book Four Collector's Hardcover / Institutional Bundle + 30-Day Pro Trial",
                  "$49.99"
                )
              }
              className="px-4 py-2 rounded-lg border border-cyan-400/50 bg-cyan-950/50 text-cyan-200 font-mono text-xs font-bold uppercase tracking-wider hover:bg-cyan-900/60 cursor-pointer"
            >
              Hardcover Bundle ($49.99)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MANUSCRIPT_SECTIONS.map((item) => (
            <div
              key={item.code}
              className="rounded-2xl border border-white/10 bg-[#08101f]/80 p-5 flex flex-col justify-between hover:border-[#ffd147]/45 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[#ffd147] bg-[#ffd147]/10 border border-[#ffd147]/30 px-2 py-0.5 rounded">
                    {item.code}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-300 truncate">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-base font-serif font-bold text-white leading-snug">
                  {item.title}
                </h3>
                <div className="rounded-lg bg-black/55 border border-cyan-500/25 px-3 py-2 font-mono text-[11px] text-cyan-200 overflow-x-auto">
                  {item.equation}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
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
