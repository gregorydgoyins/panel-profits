"use client";

import React, { useState, useEffect } from "react";
import { BookOrderModal } from "@/components/book/book-order-modal";
import { BookExcerptsShowcase } from "@/components/book/excerpts-showcase";
import { ExpertPraiseRotator } from "@/components/book/expert-praise-rotator";
import { ManuscriptPreviewSection } from "@/components/book/ManuscriptPreviewSection";
import EditorialStickyNav from "@/components/navigation/EditorialStickyNav";
import { BOOK_TWO_CHAPTER_ARCHITECTURE } from "@/lib/book/excerpts-data";

export default function BookPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState(
    "Book One Digital Edition + Full Bonus Suite"
  );
  const [selectedPrice, setSelectedPrice] = useState("$9.99");
  const [requestedBookTab, setRequestedBookTab] = useState<
    { book: "book-one" | "book-two"; seq: number } | undefined
  >(undefined);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success" || params.get("success") === "true") {
      setCheckoutSuccess(true);
    }
  }, []);

  const openCheckout = (format: string, price: string) => {
    setSelectedFormat(format);
    setSelectedPrice(price);
    setModalOpen(true);
  };

  const jumpToSampleReader = (book: "book-one" | "book-two") => {
    setRequestedBookTab((prev) => ({ book, seq: (prev?.seq ?? 0) + 1 }));
    const el = document.getElementById(`${book}-previews`) || document.getElementById("excerpts-reader");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="relative min-h-screen text-[#f8fafc] font-light selection:bg-[#fbbf24] selection:text-black">
      {/* High-Resolution Grail Vault Parallax Full-Page Background */}
      <div
        className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat opacity-95 transition-opacity duration-700"
        style={{
          backgroundImage: `url('/brand/cbse-grail-vault-bg.jpg?v=20261124_robot_vault')`,
        }}
      />
      <div className="fixed inset-0 pointer-events-none z-0 bg-gradient-to-b from-[#05080e]/30 via-transparent to-[#05080e]/70" />

      <div className="relative z-10">
        {/* Shared Sticky Parallax Header — 3 glowing sibling pills (Podcasts · Private Beta · Donate) */}
        <EditorialStickyNav currentPage="book" />

        {checkoutSuccess && (
          <div className="max-w-7xl mx-auto px-6 pt-4">
            <div className="rounded-xl border border-emerald-400/50 bg-emerald-950/75 px-5 py-3 text-sm text-emerald-100 font-mono flex items-center justify-between gap-4">
              <span>
                Order confirmed! Your Panel Profits Book order is logged, and any bundled 30-day Pro trial has been activated on your receipt.
              </span>
              <button
                type="button"
                onClick={() => setCheckoutSuccess(false)}
                className="text-xs underline text-emerald-300 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Quick Four-Book Jump Bar */}
        <div className="max-w-7xl mx-auto px-6 pt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-widest">
            <a
              href="#book-one"
              className="px-3 py-1.5 rounded-lg bg-amber-950/70 border border-[#ffd147]/65 text-[#ffe066] hover:bg-amber-900/70 transition-colors font-bold"
            >
              ◆ Book One: Sequential Art Equities
            </a>
            <a
              href="#book-two"
              className="px-3 py-1.5 rounded-lg bg-cyan-950/75 border border-cyan-400/65 text-cyan-300 hover:bg-cyan-900/70 transition-colors font-bold"
            >
              ◆ Book Two: Financial Civilization
            </a>
            <a
              href="#book-three"
              className="px-3 py-1.5 rounded-lg bg-purple-950/75 border border-purple-400/65 text-purple-200 hover:bg-purple-900/70 transition-colors font-bold"
            >
              ◆ Book Three: Valuation &amp; Game Manual
            </a>
            <a
              href="#book-four"
              className="px-3 py-1.5 rounded-lg bg-emerald-950/75 border border-emerald-400/65 text-emerald-200 hover:bg-emerald-900/70 transition-colors font-bold"
            >
              ◆ Book Four: Supply Physics &amp; Sim Manual
            </a>
          </div>
          <button
            type="button"
            onClick={() =>
              openCheckout(
                "Complete 4-Volume Digital Library Bundle (Books 1–4 + All Bonuses)",
                "$29.99"
              )
            }
            className="px-3.5 py-1.5 rounded-lg bg-emerald-950/75 border border-[#00ff66]/60 text-[#8affb8] hover:bg-emerald-900/70 text-[11px] font-mono uppercase tracking-wider font-bold cursor-pointer transition-colors"
          >
            ★ Complete 4-Volume Library ($29.99 Digital / $149.99 Hardcovers) &rarr;
          </button>
        </div>

        {/* BOOK ONE HERO SHOWCASE */}
        <section id="book-one" className="relative overflow-hidden py-6 md:py-8 px-6 scroll-mt-16">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="p-6 md:p-8 rounded-2xl bg-[#060b14]/70 backdrop-blur-2xl book-rim-gold space-y-5">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-amber-950/60 border border-[#ffd147]/60 text-[#ffe066] text-[11px] font-mono tracking-widest uppercase">
                  <span>◆</span> BOOK ONE BY GREGORY D. GOYINS // COMPLETE 25-VOLUME ILLUSTRATED EDITION
                </div>

                <h1 className="text-3xl md:text-4xl lg:text-5xl font-light text-white tracking-wide uppercase leading-tight drop-shadow-lg">
                  Panel Profits:{" "}
                  <span className="text-[#ffd147] font-normal">
                    The Architecture of Sequential Art Equities
                  </span>
                </h1>

                <p className="text-slate-100 text-sm md:text-base leading-relaxed max-w-2xl font-light drop-shadow">
                  Written by{" "}
                  <strong className="text-[#ffe066] font-medium">
                    Gregory D. Goyins
                  </strong>
                  , founder and architect of the Comic Book Stock Exchange.
                  Spanning <strong className="text-white">Prologue + 24 illustrated chapters (3,200+ pages)</strong>:
                  from 1895 newsprint press economics, wood-pulp decay kinetics,
                  forensic authentication, the 20-lens BDAI standard, all 70
                  certified CE70 benchmark seats, and 25 simulated institutional
                  firms to the six-chapter Fine-Art &times; Comics crossover
                  (Picasso &rarr; Duchamp &rarr; Magritte &rarr; Dal&iacute; &rarr;
                  Lichtenstein &rarr; Warhol &rarr; Peter Max &amp; Keith Haring
                  &rarr; Banksy, Mr. Brainwash &amp; <em>Exit Through the Gift Shop</em>),
                  culminating in Chapter 24&rsquo;s 200-page <em>Comics to Comics</em> final assertion.
                </p>

                {/* Instant Digital Purchase Bar */}
                <div className="p-4 rounded-xl bg-[#040914]/85 border border-[#ffd147]/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest text-[#ffd147] font-bold">
                      Book One Digital Edition &bull; PDF + EPUB + Kindle + 6 Free Bonus
                      Packs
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
                    onClick={() =>
                      openCheckout(
                        "Book One Digital Edition + Full Bonus Suite",
                        "$9.99"
                      )
                    }
                    className="px-6 py-3 rounded text-slate-950 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer hover:brightness-110 shrink-0"
                    style={{
                      background:
                        "linear-gradient(90deg, #ffe066 0%, #fbbf24 55%, #d97706 100%)",
                      boxShadow: "0 0 18px rgba(251, 191, 36, 0.55)",
                    }}
                  >
                    Get Book One Digital ($9.99)
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono uppercase tracking-wider text-slate-300">
                  <button
                    onClick={() =>
                      openCheckout(
                        "Book One Annotated Study Paperback + Chapter Notes & Add-Ons",
                        "$19.99"
                      )
                    }
                    className="px-3.5 py-2 rounded bg-emerald-950/55 hover:bg-emerald-900/60 text-[#8affb8] border border-[#00ff66]/50 transition-colors cursor-pointer font-semibold"
                  >
                    Annotated Paperback ($19.99 &bull; Save $10)
                  </button>
                  <button
                    onClick={() =>
                      openCheckout(
                        "Book One Hardcover Textbook Collector's Edition (All Add-Ons)",
                        "$49.99"
                      )
                    }
                    className="px-3.5 py-2 rounded bg-amber-950/55 hover:bg-amber-900/60 text-[#ffe066] border border-[#ffd147]/55 transition-colors cursor-pointer font-semibold"
                  >
                    Hardcover Textbook ($49.99 &bull; All Add-Ons)
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToSampleReader("book-one")}
                    className="text-cyan-300 hover:underline font-semibold ml-1 cursor-pointer"
                  >
                    Read 5 Free Book One Chapters &darr;
                  </button>
                </div>
              </div>
            </div>

            {/* Right 3D-Lit Luxury Hardcover Book One Cover Showcase */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div
                onClick={() =>
                  openCheckout(
                    "Book One Hardcover Textbook Collector's Edition (All Add-Ons)",
                    "$49.99"
                  )
                }
                title="Click to reserve Book One Hardcover Textbook"
                className="relative group cursor-pointer"
              >
                <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-[#d97706]/30 via-[#ffd147]/20 to-cyan-400/20 blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                <div className="relative flex items-stretch transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.015]">
                  <div className="relative w-72 sm:w-80 aspect-[2/3] rounded-l-md rounded-r-xl overflow-hidden book-rim-gold shadow-[0_28px_65px_rgba(0,0,0,0.92)] bg-[#060c1a]">
                    <img
                      src="/brand/panel-profits-book-cover.jpg"
                      alt="Panel Profits: The Architecture of Sequential Art Equities by Gregory D. Goyins — Official Book One Hardcover"
                      className="w-full h-full object-cover block"
                      loading="eager"
                    />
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

                <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest text-[#ffe066]">
                  <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-[#ffd147]/50">
                    Digital $9.99
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-[#00ff66]/50 text-[#8affb8]">
                    Paperback $19.99
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-[#ffd147]/70 text-white">
                    Hardcover $49.99
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto mt-8">
            <BookExcerptsShowcase
              onOpenCheckout={openCheckout}
              singleBookMode="book-one"
              hideUpgradeBanner
            />
          </div>
        </section>

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-6 py-6 space-y-14">
          {/* BOOK TWO FLAGSHIP QUANTITATIVE SHOWCASE + CHAPTER ARCHITECTURE */}
          <section id="book-two" className="space-y-8 scroll-mt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left 3D-Lit Luxury Hardcover Book Two Cover Showcase */}
              <div className="lg:col-span-4 flex flex-col items-center order-2 lg:order-1">
                <div
                  onClick={() =>
                    openCheckout(
                      "Book Two Hardcover Textbook Collector's Edition (All Add-Ons)",
                      "$49.99"
                    )
                  }
                  title="Click to reserve Book Two Hardcover Textbook"
                  className="relative group cursor-pointer"
                >
                  <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-cyan-500/30 via-[#ffd147]/25 to-emerald-400/25 blur-xl opacity-80 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="relative flex items-stretch transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.015]">
                    <div className="relative w-72 sm:w-80 aspect-[2/3] rounded-l-md rounded-r-xl overflow-hidden book-rim-gold shadow-[0_28px_65px_rgba(0,0,0,0.92)] bg-[#060c1a]">
                      <img
                        src="/brand/panel-profits-book-two-cover.jpg"
                        alt="Panel Profits: The Architecture of a Persistent Financial Civilization by Gregory D. Goyins — Official Book Two Hardcover"
                        className="w-full h-full object-cover block"
                        loading="eager"
                      />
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

                  <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest text-cyan-200">
                    <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-cyan-400/50">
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

              {/* Right Book Two Treatise Overview & Checkout */}
              <div className="lg:col-span-8 order-1 lg:order-2">
                <div className="p-6 md:p-8 rounded-2xl bg-[#050d1a]/80 backdrop-blur-2xl unlock-rim-ice space-y-5">
                  <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-cyan-950/70 border border-cyan-400/65 text-cyan-300 text-[11px] font-mono tracking-widest uppercase">
                    <span>◆</span> BOOK TWO BY GREGORY D. GOYINS // DEFINITIVE
                    QUANTITATIVE &amp; ECONOMETRIC EDITION
                  </div>

                  <h2 className="text-2xl md:text-4xl font-light text-white tracking-wide uppercase leading-tight drop-shadow-lg">
                    Panel Profits:{" "}
                    <span className="text-cyan-300 font-normal">
                      The Architecture of a Persistent Financial Civilization
                    </span>
                  </h2>

                  <p className="text-slate-100 text-sm md:text-base leading-relaxed font-light">
                    Where <strong className="text-[#ffe066]">Book One</strong>{" "}
                    establishes cultural history, forensic conservation, and
                    fine-art provenance,{" "}
                    <strong className="text-cyan-300 font-medium">
                      Book Two
                    </strong>{" "}
                    delivers the complete mathematical and institutional engine:
                    <strong className="text-white">
                      {" "}
                      12 rigorous volumes, 665 equations, and 730 reference
                      tables
                    </strong>{" "}
                    spanning GAAP/museum balance-sheet ontology, capture-recapture
                    census estimation,{" "}
                    <strong className="text-white">
                      Financial Constellation Theory (FCT)
                    </strong>
                    , Rosen hedonic grade–price surfaces, Kyle &amp;
                    Glosten–Milgrom thin-float microstructure, VPIN toxicity,
                    multi-tier circuit breakers, the 15-layer financial
                    instrument stack, and the end-to-end Galactus macro-shock
                    double-entry stress test—framed strictly inside a{" "}
                    <span className="text-[#8affb8]">
                      100% virtual-currency educational simulation where zero
                      real money changes hands
                    </span>
                    .
                  </p>

                  {/* Book Two Instant Digital + Complete 4-Volume Bundle Bar */}
                  <div className="p-4 rounded-xl bg-[#040914]/90 border border-cyan-400/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
                        Book Two Digital Edition &bull; Full Treatise +
                        208-Equation Master Formulary
                      </div>
                      <div className="text-2xl sm:text-3xl font-mono font-bold text-white flex items-baseline gap-2.5 mt-0.5">
                        <span>$9.99</span>
                        <span className="text-xs font-mono line-through text-slate-400 font-normal">
                          $24.99
                        </span>
                        <span className="text-[10px] font-mono text-cyan-200 font-bold bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-400/55">
                          OR ALL 4 BOOKS $29.99
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <button
                        onClick={() =>
                          openCheckout(
                            "Book Two Quantitative Digital Edition + 208-Equation Formulary",
                            "$9.99"
                          )
                        }
                        className="px-5 py-3 rounded text-slate-950 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer hover:brightness-110"
                        style={{
                          background:
                            "linear-gradient(90deg, #7df9ff 0%, #00e5ff 52%, #0099ff 100%)",
                          boxShadow: "0 0 18px rgba(0, 229, 255, 0.5)",
                        }}
                      >
                        Get Book Two Digital ($9.99)
                      </button>
                      <button
                        onClick={() =>
                          openCheckout(
                            "Complete 4-Volume Digital Library Bundle (Books 1–4 + All Bonuses)",
                            "$29.99"
                          )
                        }
                        className="px-4 py-3 rounded bg-amber-950/70 hover:bg-amber-900/75 text-[#ffe066] border border-[#ffd147]/65 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer"
                      >
                        All 4 Books ($29.99)
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono uppercase tracking-wider text-slate-300">
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Two Annotated Quantitative Paperback + Formulary Workbook",
                          "$19.99"
                        )
                      }
                      className="px-3.5 py-2 rounded bg-emerald-950/55 hover:bg-emerald-900/60 text-[#8affb8] border border-[#00ff66]/50 transition-colors cursor-pointer font-semibold"
                    >
                      Book Two Paperback ($19.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Two Hardcover Textbook Collector's Edition (All Add-Ons)",
                          "$49.99"
                        )
                      }
                      className="px-3.5 py-2 rounded bg-amber-950/55 hover:bg-amber-900/60 text-[#ffe066] border border-[#ffd147]/55 transition-colors cursor-pointer font-semibold"
                    >
                      Book Two Hardcover ($49.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Complete 4-Volume Hardcover Library Set (Books 1–4 + 30-Day Pro Trial)",
                          "$149.99"
                        )
                      }
                      className="px-3.5 py-2 rounded bg-cyan-950/60 hover:bg-cyan-900/65 text-cyan-200 border border-cyan-400/55 transition-colors cursor-pointer font-semibold"
                    >
                      All 4 Hardcovers ($149.99 &bull; Save $50)
                    </button>
                    <button
                      type="button"
                      onClick={() => jumpToSampleReader("book-two")}
                      className="text-[#8affb8] hover:underline font-semibold ml-1 cursor-pointer"
                    >
                      Read 3 Free Book Two Chapters &darr;
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Book Two Complete 12-Volume Quantitative Syllabus Grid */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-cyan-400/30">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-300">
                    Inside Book Two &bull;Companion to Season 2 of The Four-Color
                    Vault
                  </div>
                  <h3 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-0.5">
                    Book Two Chapter &amp; Quantitative Volume Architecture
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[#ffe066] uppercase tracking-wider">
                  Prologue + Volumes I–X + Epilogue &amp; 208-Equation Formulary
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {BOOK_TWO_CHAPTER_ARCHITECTURE.map((vol) => (
                  <div
                    key={vol.code}
                    onClick={() => jumpToSampleReader("book-two")}
                    className="group p-5 rounded-xl bg-[#050c18]/80 backdrop-blur-xl border border-cyan-400/25 hover:border-cyan-300/65 cursor-pointer flex flex-col justify-between space-y-3 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-cyan-300 font-mono text-xs font-bold uppercase tracking-widest">
                          {vol.code}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-200 border border-cyan-400/35">
                          {vol.metrics}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-normal text-white uppercase tracking-wide group-hover:text-cyan-200 transition-colors">
                        {vol.title}
                      </h4>
                      <div className="text-[11px] text-[#ffe066]/90 font-light">
                        {vol.subtitle}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed font-light">
                        {vol.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <BookExcerptsShowcase
              onOpenCheckout={openCheckout}
              singleBookMode="book-two"
              hideUpgradeBanner
            />
          </section>

          {/* BOOK THREE: Empirical Valuation & Official Exchange Game Manual */}
          <section id="book-three" className="space-y-8 scroll-mt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <div className="p-6 md:p-8 rounded-2xl bg-[#060b14]/75 backdrop-blur-2xl book-rim-gold space-y-5">
                  <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-purple-950/70 border border-purple-400/60 text-purple-200 text-[11px] font-mono tracking-widest uppercase">
                    <span>◆</span> BOOK THREE BY GREGORY D. GOYINS // EMPIRICAL VALUATION &amp; EXCHANGE GAME MANUAL
                  </div>

                  <h2 className="text-2xl md:text-4xl font-light text-white tracking-wide uppercase leading-tight drop-shadow-lg">
                    Panel Profits:{" "}
                    <span className="text-purple-300 font-normal">
                      Empirical Valuation &amp; Official Exchange Game Manual
                    </span>
                  </h2>

                  <p className="text-slate-100 text-sm md:text-base leading-relaxed font-light">
                    Where <strong className="text-[#ffe066]">Book One</strong> establishes cultural provenance and{" "}
                    <strong className="text-cyan-300">Book Two</strong> builds the persistent institutional civilization,{" "}
                    <strong className="text-purple-300 font-medium">Book Three</strong> serves as the practitioner&apos;s empirical desk manual. Unifying the{" "}
                    <strong className="text-white">Four-Dimensional Valuation Surface</strong>{" "}
                    (<span className="font-mono text-purple-200">S: (k, g, X_k, t) &rarr; P(k, g, t)</span>) with the official rules of the funded training exchange—S$10,000 starting bankrolls, fractional-second auction settlement, bank collateralization ratios, and 25-firm desk governance—it turns theory into disciplined daily execution.
                  </p>

                  {/* Instant Digital Purchase Bar */}
                  <div className="p-4 rounded-xl bg-[#040914]/85 border border-purple-400/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="text-[10px] font-mono uppercase tracking-widest text-purple-300 font-bold">
                        Book Three Digital Edition &bull; PDF + EPUB + Kindle + 6 Free Bonus Packs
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
                        openCheckout(
                          "Book Three Digital Edition + Full Bonus Suite",
                          "$9.99"
                        )
                      }
                      className="px-6 py-3 rounded text-slate-950 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer hover:brightness-110 shrink-0"
                      style={{
                        background:
                          "linear-gradient(90deg, #d8b4fe 0%, #a855f7 55%, #7e22ce 100%)",
                        boxShadow: "0 0 18px rgba(168, 85, 247, 0.5)",
                      }}
                    >
                      Get Book Three Digital ($9.99)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono uppercase tracking-wider text-slate-300">
                    <button
                      type="button"
                      onClick={() =>
                        openCheckout(
                          "Book Three Annotated Study Paperback + Game Manual + 30-Day Pro Trial",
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
                        openCheckout(
                          "Book Three Hardcover Textbook Collector's Edition (All Add-Ons + 30-Day Pro Trial)",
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

              {/* Right 3D-Lit Luxury Hardcover Book Three Cover Showcase */}
              <div className="lg:col-span-4 flex flex-col items-center">
                <div
                  onClick={() =>
                    openCheckout(
                      "Book Three Hardcover Textbook Collector's Edition (All Add-Ons + 30-Day Pro Trial)",
                      "$49.99"
                    )
                  }
                  title="Click to reserve Book Three Hardcover Textbook"
                  className="relative group cursor-pointer"
                >
                  <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-purple-500/30 via-[#ffd147]/20 to-cyan-400/20 blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                  <div className="relative flex items-stretch transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.015]">
                    <div className="relative w-72 sm:w-80 aspect-[2/3] rounded-l-md rounded-r-xl overflow-hidden book-rim-gold shadow-[0_28px_65px_rgba(0,0,0,0.92)] bg-[#060c1a]">
                      <img
                        src="/brand/panel-profits-book-cover.jpg"
                        alt="Panel Profits: Empirical Valuation & Official Exchange Game Manual by Gregory D. Goyins — Book Three Hardcover"
                        className="w-full h-full object-cover block brightness-90 contrast-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#080514]/90 via-[#080514]/25 to-transparent pointer-events-none" />
                      <div className="absolute bottom-5 left-4 right-4 text-center space-y-1 pointer-events-none">
                        <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-purple-300 font-bold">
                          Volume III &bull; Game &amp; Valuation Manual
                        </div>
                        <div className="text-sm font-serif font-bold text-white leading-snug">
                          Empirical Valuation &amp; Exchange Rules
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

                  <div className="mt-3 flex items-center justify-center gap-2 text-[10px] font-mono uppercase tracking-widest text-purple-200">
                    <span className="px-2 py-0.5 rounded bg-[#060b14]/85 border border-purple-400/50">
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
            </div>

            {/* Book Three Chapter & Game Manual Preview Grid */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-purple-400/30">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-purple-300">
                    Inside Book Three &bull; Empirical Valuation &amp; Official Exchange Game Manual
                  </div>
                  <h3 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-0.5">
                    Book Three Chapter Previews
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[#ffe066] uppercase tracking-wider">
                  4D Hedonic Surface + S$10,000 Exchange Rules + 25-Firm Ops
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    code: "PART I",
                    badge: "4D HEDONIC SURFACE",
                    title: "The Four-Dimensional Valuation Hyper-Surface",
                    summary:
                      "Formalizes S: (k, g, X_k, t) -> P(k, g, t) across asset identity, certified numeric grade (0.5–10.0), census scarcity vectors, and macro time coordinates.",
                  },
                  {
                    code: "PART II",
                    badge: "EXCHANGE GAME MANUAL",
                    title: "S$10,000 Bankrolls & Fractional-Second Settlement",
                    summary:
                      "Documents funded training balances, strict confirmed-close settlement clocks, zero-guessed-close integrity, and bank collateralization ratios.",
                  },
                  {
                    code: "PART III",
                    badge: "INSTITUTIONAL DESK OPS",
                    title: "25-Firm Governance, Margins & Custody Ledgers",
                    summary:
                      "Covers segregated client vs. proprietary balance sheets, Series 100–400 licensing gates, margin haircuts, and sovereign vault custody rules.",
                  },
                ].map((ch) => (
                  <div
                    key={ch.code}
                    className="group p-5 rounded-xl bg-[#050c18]/80 backdrop-blur-xl border border-purple-400/25 hover:border-purple-300/65 flex flex-col justify-between space-y-3 transition-all"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-purple-300 font-mono text-xs font-bold uppercase tracking-widest">
                          {ch.code}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950/80 text-purple-200 border border-purple-400/35">
                          {ch.badge}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-normal text-white uppercase tracking-wide group-hover:text-purple-200 transition-colors">
                        {ch.title}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed font-light">
                        {ch.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* BOOK FOUR: Quantitative Supply Physics & Exchange Simulation Manual */}
          <ManuscriptPreviewSection onOpenCheckout={openCheckout} />

          {/* Testimonials */}
          <ExpertPraiseRotator />

          {/* Loaded 6-Card Free Digital Bonus Suite */}
          <section id="whats-included" className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#ffd147]/25">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#ffd147]">
                  Included Free With Every Edition (Starting at $9.99)
                </div>
                <h2 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-0.5">
                  Full Treatise + 6 Loaded Digital Field Tools &amp; Bonus Packs
                </h2>
              </div>
              <span className="text-[11px] font-mono text-[#8affb8] uppercase tracking-wider">
                Instant PDF &bull; EPUB &bull; Kindle + Bonus Vault
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  num: "01",
                  badge: "INCLUDED FREE",
                  title: "Complete Illustrated & Quantitative Editions",
                  desc: "Gregory D. Goyins's unabridged Book One (25 illustrated volumes) or Book Two (Prologue + 12 quantitative chapters & 208-equation formulary) in 300 DPI searchable PDF, EPUB & Kindle.",
                },
                {
                  num: "02",
                  badge: "BONUS TOOLKIT",
                  title: "20-Lens BDAI Valuation Worksheet Pack",
                  desc: "Printable & fillable Barnes-Dewey Aesthetic Index scoring sheets so you can run The Room Test on any raw or graded comic in your collection.",
                },
                {
                  num: "03",
                  badge: "BONUS DATA",
                  title: "CE70 Constitutional Benchmark Ledger (CSV + PDF)",
                  desc: "Complete reference tables for all 70 certified CE70 benchmark seats across 9 canonical eras, survival curves, and grade spreads.",
                },
                {
                  num: "04",
                  badge: "BONUS CHEAT SHEET",
                  title: "Trading Desk & Grading Quick-Reference Deck",
                  desc: "Laminated-style printable reference sheets covering the Nine Canonical Eras, Nine Pricing Truth Classes, and dynamic slab haircut matrices.",
                },
                {
                  num: "05",
                  badge: "BONUS STUDY DECK",
                  title: "Series 100–400 Licensing Flashcard Suite",
                  desc: "Interactive digital & printable study flashcards covering order microstructure, segregated custody ledgers, and 50 real financial exam tracks.",
                },
                {
                  num: "06",
                  badge: "BONUS ACCESS",
                  title: "300 DPI Plate Gallery + Beta Priority Invite",
                  desc: "Archival plate gallery, lifetime free digital updates, and a priority invite to the Q1 2027 Private Beta virtual-currency simulation terminal.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  onClick={() =>
                    openCheckout(
                      "Complete 4-Volume Digital Library Bundle (Books 1–4 + All Bonuses)",
                      "$29.99"
                    )
                  }
                  className="group p-5 rounded-xl bg-[#060b14]/70 backdrop-blur-xl book-rim-gold cursor-pointer flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#ffd147] font-mono text-lg font-bold">
                        {item.num}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/75 text-[#8affb8] border border-[#00ff66]/45 group-hover:bg-[#ffd147] group-hover:text-black group-hover:border-[#ffd147] font-bold transition-colors">
                        {item.badge} &rarr;
                      </span>
                    </div>
                    <h3 className="text-base font-normal text-white uppercase tracking-wide group-hover:text-[#ffe066] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed font-light">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Three-Tier Editions Comparison */}
          <section id="editions" className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#ffd147]/25">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#ffd147]">
                  Choose Your Edition &amp; Add-On Suite (Book 1, Book 2, Book 3, Book 4, or Complete 4-Volume Library)
                </div>
                <h2 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-0.5">
                  Acquire Gregory D. Goyins&apos;s Panel Profits Library
                </h2>
              </div>
              <span className="text-[11px] font-mono text-slate-300 uppercase tracking-wider">
                Single Volume ($9.99 / $19.99 / $49.99) &bull; Complete 4-Volume
                Library ($29.99 / $149.99)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
              {/* TIER 1: Digital Edition */}
              <div className="p-6 rounded-xl bg-[#060b14]/75 backdrop-blur-xl book-rim-gold flex flex-col justify-between space-y-6 relative">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#ffd147] uppercase tracking-widest font-bold">
                      Tier 01 &bull; Instant Download
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-400/45">
                      60% Off Launch
                    </span>
                  </div>
                  <h3 className="text-lg font-normal text-white uppercase tracking-wide">
                    Digital Edition + Bonus Vault
                  </h3>
                  <div className="text-3xl font-mono font-bold text-[#ffe066] flex items-baseline gap-2.5">
                    <span>$9.99</span>
                    <span className="text-xs font-mono text-cyan-300 font-normal">
                      or $29.99 All 4 Books (Save $10)
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    Complete unabridged digital access packed with six
                    actionable collector &amp; trading desk field tools—delivered
                    instantly.
                  </p>

                  <ul className="space-y-2 pt-2 border-t border-white/10 text-xs text-slate-200 font-light">
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          300 DPI Searchable PDF, EPUB &amp; Kindle
                        </strong>{" "}
                        (Book 1, Book 2, Book 3, or Book 4)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          20-Lens BDAI Worksheets &amp; 208-Equation Formulary
                        </strong>{" "}
                        (Printable &amp; Fillable PDF)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          CE70 Master Reference Ledger
                        </strong>{" "}
                        (All 70 Certified Benchmark Seats — CSV &amp; PDF)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Desk Cheat Sheets &amp; Series 100–400 Flashcards
                        </strong>{" "}
                        + Private Beta Invite
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() =>
                      openCheckout(
                        "Complete 4-Volume Digital Library Bundle (Books 1–4 + All Bonuses)",
                        "$29.99"
                      )
                    }
                    className="w-full py-2.5 rounded text-slate-950 font-mono text-xs uppercase tracking-widest font-bold transition-all cursor-pointer hover:brightness-110"
                    style={{
                      background:
                        "linear-gradient(90deg, #ffe066 0%, #fbbf24 55%, #d97706 100%)",
                    }}
                  >
                    Complete 4-Book Digital Library ($29.99 &bull; Save $10)
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book One Digital Edition + Full Bonus Suite",
                          "$9.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-[#ffe066] border border-[#ffd147]/45 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 1 ($9.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Two Quantitative Digital Edition + 208-Equation Formulary",
                          "$9.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-cyan-300 border border-cyan-400/45 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 2 ($9.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Three Digital Edition + Full Bonus Suite",
                          "$9.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-purple-300 border border-purple-400/45 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 3 ($9.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Four Digital Edition + Full Bonus Suite",
                          "$9.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-emerald-300 border border-emerald-400/45 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 4 ($9.99)
                    </button>
                  </div>
                </div>
              </div>

              {/* TIER 2: Annotated Study Paperback */}
              <div className="p-6 rounded-xl bg-[#05140d]/85 backdrop-blur-xl podcast-rim-green flex flex-col justify-between space-y-6 relative">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#8affb8] uppercase tracking-widest font-bold">
                      Tier 02 &bull; Annotated Note Edition
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#00ff66] text-slate-950">
                      Save $10 (33% Off)
                    </span>
                  </div>
                  <h3 className="text-lg font-normal text-white uppercase tracking-wide">
                    Annotated Study Paperback
                  </h3>
                  <div className="text-3xl font-mono font-bold text-[#8affb8] flex items-baseline gap-2.5">
                    <span>$19.99</span>
                    <span className="text-xs font-mono text-emerald-200/80 font-normal">
                      per volume
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-light">
                    Built for serious readers, dealers, and students—featuring
                    dedicated note-keeping margins and end-of-chapter workbooks.
                  </p>

                  <ul className="space-y-2 pt-2 border-t border-[#00ff66]/25 text-xs text-slate-100 font-light">
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">★</span>
                      <span>
                        <strong className="text-[#8affb8] font-medium">
                          Includes Full Digital Edition + All 6 Free Digital
                          Bonuses
                        </strong>{" "}
                        (Instant Download Today)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Wide Marginalia &amp; Quantitative Drill Pages
                        </strong>{" "}
                        in every chapter
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Heavyweight Full-Color Trade Paperback
                        </strong>{" "}
                        + Printed CE70 Reference Bookmark Card
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() =>
                      openCheckout(
                        "Book One Annotated Study Paperback + Chapter Notes & Add-Ons",
                        "$19.99"
                      )
                    }
                    className="py-2.5 rounded text-slate-950 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer hover:brightness-110"
                    style={{
                      background:
                        "linear-gradient(90deg, #8affb8 0%, #00ff66 55%, #10b981 100%)",
                    }}
                  >
                    Book 1 ($19.99)
                  </button>
                  <button
                    onClick={() =>
                      openCheckout(
                        "Book Two Annotated Quantitative Paperback + Formulary Workbook",
                        "$19.99"
                      )
                    }
                    className="py-2.5 rounded bg-emerald-950/80 hover:bg-emerald-900/80 text-[#8affb8] border border-[#00ff66]/65 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                  >
                    Book 2 ($19.99)
                  </button>
                  <button
                    onClick={() =>
                      openCheckout(
                        "Book Three Annotated Study Paperback + Game Manual + 30-Day Pro Trial",
                        "$19.99"
                      )
                    }
                    className="py-2.5 rounded bg-emerald-950/80 hover:bg-emerald-900/80 text-purple-200 border border-purple-400/55 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                  >
                    Book 3 ($19.99)
                  </button>
                  <button
                    onClick={() =>
                      openCheckout(
                        "Book Four Annotated Study Paperback + 30-Day Pro Trial (PANELPROFITS30)",
                        "$19.99"
                      )
                    }
                    className="py-2.5 rounded bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-200 border border-emerald-400/55 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                  >
                    Book 4 ($19.99)
                  </button>
                </div>
              </div>

              {/* TIER 3: Smyth-Sewn Hardcover Textbook */}
              <div className="p-6 rounded-xl bg-[#0a0f1e]/90 backdrop-blur-xl book-rim-gold flex flex-col justify-between space-y-6 relative ring-1 ring-[#ffd147]/60 shadow-[0_0_40px_rgba(251,191,36,0.16)]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#ffd147] uppercase tracking-widest font-bold">
                      Tier 03 &bull; Flagship Hardcover Vault
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#ffd147] text-slate-950">
                      4-Book Set $149.99
                    </span>
                  </div>
                  <h3 className="text-lg font-normal text-white uppercase tracking-wide">
                    Hardcover Textbook Edition
                  </h3>
                  <div className="text-3xl font-mono font-bold text-[#ffe066] flex items-baseline gap-2.5">
                    <span>$49.99</span>
                    <span className="text-xs font-mono text-amber-200/80 font-normal">
                      or $149.99 All 4 Hardcovers
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-light">
                    Gold-foil embossed midnight-navy Smyth-sewn cloth
                    hardcover—combining museum print craft, lay-flat desk
                    binding, and every digital &amp; physical add-on unlocked.
                  </p>

                  <ul className="space-y-2 pt-2 border-t border-[#ffd147]/30 text-xs text-slate-100 font-light">
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">★</span>
                      <span>
                        <strong className="text-[#ffe066] font-medium">
                          ALL Digital + Paperback Workbook Add-Ons Included
                        </strong>
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          8.5&times;11&Prime; Smyth-Sewn Gold-Foil Cloth
                          Hardcover
                        </strong>{" "}
                        + Numbered First-Printing Bookplate certified by Gregory
                        D. Goyins
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Fold-Out 25-Firm &amp; 70-Seat CE70 Reference Map
                        </strong>{" "}
                        + Founding Reader Tier-1 Beta Seat
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={() =>
                      openCheckout(
                        "Complete 4-Volume Hardcover Library Set (Books 1–4 + 30-Day Pro Trial)",
                        "$149.99"
                      )
                    }
                    className="w-full py-2.5 rounded text-slate-950 font-mono text-xs uppercase tracking-widest font-bold transition-all cursor-pointer hover:brightness-110"
                    style={{
                      background:
                        "linear-gradient(90deg, #ffe066 0%, #fbbf24 55%, #d97706 100%)",
                      boxShadow: "0 0 18px rgba(251, 191, 36, 0.55)",
                    }}
                  >
                    All 4 Hardcovers ($149.99 &bull; Save $50)
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book One Hardcover Textbook Collector's Edition (All Add-Ons)",
                          "$49.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-[#ffe066] border border-[#ffd147]/50 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 1 ($49.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Two Hardcover Textbook Collector's Edition (All Add-Ons)",
                          "$49.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-cyan-300 border border-cyan-400/50 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 2 ($49.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Three Hardcover Textbook Collector's Edition (All Add-Ons + 30-Day Pro Trial)",
                          "$49.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-purple-300 border border-purple-400/50 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 3 ($49.99)
                    </button>
                    <button
                      onClick={() =>
                        openCheckout(
                          "Book Four Hardcover Textbook Collector's Edition (All Add-Ons + 30-Day Pro Trial)",
                          "$49.99"
                        )
                      }
                      className="py-2 rounded bg-white/10 hover:bg-white/20 text-emerald-300 border border-emerald-400/50 font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer"
                    >
                      Book 4 ($49.99)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Final Call to Action: Complete 4-Volume Library */}
          <div className="p-8 sm:p-10 rounded-2xl bg-[#040d18]/90 backdrop-blur-2xl unlock-rim-ice text-center space-y-4">
            <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
              Ready to Enter the Secular Temple?
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-white uppercase tracking-wide">
              Acquire All Four Volumes Together &amp; Unlock 30 Days of Pro
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Get every chapter, equation, and quantitative manual in one bundle—including your 30-day Panel Profits Pro trial (<code className="text-[#8affb8]">PANELPROFITS30</code>).
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  openCheckout(
                    "Complete 4-Volume Digital Library Bundle (Books 1–4 + All Bonuses)",
                    "$29.99"
                  )
                }
                className="px-6 py-3.5 rounded-lg text-slate-950 font-mono font-bold uppercase tracking-widest text-xs hover:brightness-110 cursor-pointer"
                style={{
                  background:
                    "linear-gradient(90deg, #ffe066 0%, #fbbf24 52%, #d97706 100%)",
                  boxShadow: "0 0 18px rgba(251, 191, 36, 0.55)",
                }}
              >
                All 4 Digital Editions ($29.99 &bull; Save $10)
              </button>
              <button
                type="button"
                onClick={() =>
                  openCheckout(
                    "Complete 4-Volume Hardcover Library Set (Books 1–4 + 30-Day Pro Trial)",
                    "$149.99"
                  )
                }
                className="px-6 py-3.5 rounded-lg bg-[#040c18] hover:bg-emerald-950/60 text-[#8affb8] border border-[#00ff66]/60 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer"
              >
                All 4 Hardcovers ($149.99 &bull; Save $50)
              </button>
            </div>
          </div>
        </main>

        {/* Footer — Mirrors /podcasts */}
        <footer className="mt-16 mb-10 max-w-xl mx-auto px-6 py-4 rounded-xl border border-[#ffd147]/30 bg-[#060b14]/60 backdrop-blur-xl text-center text-xs uppercase tracking-widest text-slate-300 shadow-2xl">
          <p className="mb-1 text-slate-200">
            Panel Profits by Gregory D. Goyins &bull; Book One &middot; Book Two &middot; Book Three &middot; Book Four
          </p>
          <p className="text-slate-400 text-[10px]">
            100% Virtual-Currency Educational Simulation &bull; Zero Real Money
            &bull; Canonical Archive
          </p>
        </footer>
      </div>

      {/* Book Order Modal */}
      <BookOrderModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        selectedFormat={selectedFormat}
        price={selectedPrice}
      />
    </div>
  );
}
