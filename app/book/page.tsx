"use client";

import React, { useState } from "react";
import { BookOrderModal } from "@/components/book/book-order-modal";
import { BookExcerptsShowcase } from "@/components/book/excerpts-showcase";
import { ExpertPraiseRotator } from "@/components/book/expert-praise-rotator";
import EditorialStickyNav from "@/components/navigation/EditorialStickyNav";

export default function BookPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState(
    "Digital Edition + Full Bonus Suite"
  );
  const [selectedPrice, setSelectedPrice] = useState("$9.99");

  const openCheckout = (format: string, price: string) => {
    setSelectedFormat(format);
    setSelectedPrice(price);
    setModalOpen(true);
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

        {/* Sleek Hero Header — Mirrors /podcasts Layout Rhythm */}
        <section className="relative overflow-hidden py-6 md:py-8 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="p-6 md:p-8 rounded-2xl bg-[#060b14]/70 backdrop-blur-2xl book-rim-gold space-y-5">
                <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-amber-950/60 border border-[#ffd147]/60 text-[#ffe066] text-[11px] font-mono tracking-widest uppercase">
                  <span>◆</span> BOOK ONE BY GREGORY D. GOYINS // DEFINITIVE
                  ILLUSTRATED EDITION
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
                  Uniting gripping non-fiction history with institutional
                  financial economics—wood-pulp decay kinetics, third-party
                  certification epistemics, the 20-lens Barnes-Dewey Aesthetic
                  Index, 25 institutional trading firms, and CE70 constitutional
                  benchmark dossiers.
                </p>

                {/* Instant Digital Purchase Bar */}
                <div className="p-4 rounded-xl bg-[#040914]/85 border border-[#ffd147]/55 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-widest text-[#ffd147] font-bold">
                      Digital Edition &bull; PDF + EPUB + Kindle + 6 Free Bonus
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
                        "Digital Edition + Full Bonus Suite",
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
                    Get Digital + Bonuses ($9.99)
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono uppercase tracking-wider text-slate-300">
                  <button
                    onClick={() =>
                      openCheckout(
                        "Annotated Study Paperback + Chapter Notes & Add-Ons",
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
                        "Hardcover Textbook Collector's Edition (All Add-Ons)",
                        "$49.99"
                      )
                    }
                    className="px-3.5 py-2 rounded bg-amber-950/55 hover:bg-amber-900/60 text-[#ffe066] border border-[#ffd147]/55 transition-colors cursor-pointer font-semibold"
                  >
                    Hardcover Textbook ($49.99 &bull; All Add-Ons)
                  </button>
                  <a
                    href="#excerpts-reader"
                    className="text-cyan-300 hover:underline font-semibold ml-1"
                  >
                    Read Free Sample &darr;
                  </a>
                </div>
              </div>
            </div>

            {/* Right 3D-Lit Luxury Hardcover Book Cover Showcase */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div
                onClick={() =>
                  openCheckout(
                    "Hardcover Textbook Collector's Edition (All Add-Ons)",
                    "$49.99"
                  )
                }
                title="Click to reserve Hardcover Textbook or choose edition below"
                className="relative group cursor-pointer"
              >
                {/* Ambient gold aura behind book */}
                <div className="absolute -inset-3 rounded-2xl bg-gradient-to-tr from-[#d97706]/30 via-[#ffd147]/20 to-cyan-400/20 blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                {/* 3D Book Container with realistic page-block edge */}
                <div className="relative flex items-stretch transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.015]">
                  <div className="relative w-72 sm:w-80 aspect-[2/3] rounded-l-md rounded-r-xl overflow-hidden book-rim-gold shadow-[0_28px_65px_rgba(0,0,0,0.92)] bg-[#060c1a]">
                    <img
                      src="/brand/panel-profits-book-cover.jpg"
                      alt="Panel Profits: The Architecture of Sequential Art Equities by Gregory D. Goyins — Official Book One Hardcover"
                      className="w-full h-full object-cover block"
                      loading="eager"
                    />
                    {/* Subtle hardcover gloss & left spine crease sheen */}
                    <div className="absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/55 via-white/10 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12] opacity-60 group-hover:opacity-90 transition-opacity pointer-events-none" />
                  </div>
                  {/* Realistic gilded cream page-block edge on right */}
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
        </section>

        {/* Main Content Area — Mirrors /podcasts Clean Vertical Rhythm */}
        <main className="max-w-7xl mx-auto px-6 py-6 space-y-12">
          {/* Loaded 6-Card Free Digital Bonus Suite */}
          <section id="whats-included" className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#ffd147]/25">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#ffd147]">
                  Included Free With Every Edition (Starting at $9.99)
                </div>
                <h2 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-0.5">
                  Full Book + 6 Loaded Digital Field Tools &amp; Bonus Packs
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
                  title: "Complete 1,000+ Page Illustrated Textbook",
                  desc: "Gregory D. Goyins's unabridged Book One in 300 DPI searchable PDF, EPUB & Kindle—from 1895 newsprint press economics to all 25 institutional firms.",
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
                  desc: "Complete reference tables for all 65 certified CE70 seats across 9 eras plus the 5 open constitutional seats, survival curves, and grade spreads.",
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
                  desc: "140+ full-color archival plates, lifetime free updates to Book One digital releases, and a priority invite to the Q1 2027 Private Beta terminal.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  onClick={() =>
                    openCheckout("Digital Edition + Full Bonus Suite", "$9.99")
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

          {/* Rotating 8-Expert In-Universe Commentary */}
          <ExpertPraiseRotator />

          {/* Three-Tier Editions Comparison — $9.99 Digital · $19.99 Annotated Paperback · $49.99 Hardcover Textbook */}
          <section id="editions" className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-[#ffd147]/25">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-widest text-[#ffd147]">
                  Choose Your Edition &amp; Add-On Suite
                </div>
                <h2 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-0.5">
                  Acquire Gregory D. Goyins&apos;s Panel Profits (Book One)
                </h2>
              </div>
              <span className="text-[11px] font-mono text-slate-300 uppercase tracking-wider">
                Digital ($9.99) &bull; Annotated Paperback ($19.99) &bull;
                Hardcover Textbook ($49.99)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
              {/* TIER 1: $9.99 Digital Edition + 6 Free Bonuses */}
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
                    <span className="text-xs font-mono line-through text-slate-400 font-normal">
                      $24.99
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    The complete unabridged digital book packed with six
                    actionable collector &amp; trading desk field tools—delivered
                    instantly.
                  </p>

                  <ul className="space-y-2 pt-2 border-t border-white/10 text-xs text-slate-200 font-light">
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          1,000+ Page Illustrated Book
                        </strong>{" "}
                        (300 DPI PDF, EPUB &amp; Kindle)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          20-Lens BDAI Valuation Worksheets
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
                        (65 Certified + 5 Open Seats CSV &amp; PDF)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Desk Cheat Sheets &amp; Series 100–400 Flashcards
                        </strong>{" "}
                        (Eras, Truth Classes &amp; Haircuts)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          140+ Archival Plate Gallery
                        </strong>{" "}
                        + Private Beta Invite &amp; Lifetime Digital Updates
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() =>
                    openCheckout("Digital Edition + Full Bonus Suite", "$9.99")
                  }
                  className="w-full py-3 rounded bg-white/10 hover:bg-white/20 text-[#ffe066] border border-[#ffd147]/55 font-mono text-xs uppercase tracking-widest font-bold transition-all cursor-pointer"
                >
                  Instant Download ($9.99)
                </button>
              </div>

              {/* TIER 2: $19.99 Annotated Study Paperback + Chapter Notes & Study Add-Ons */}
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
                    <span className="text-xs font-mono line-through text-slate-400 font-normal">
                      $29.99
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-light">
                    Built for serious readers, dealers, and students who mark up
                    their books—featuring dedicated note-keeping margins and
                    end-of-chapter workbooks in every chapter.
                  </p>

                  <ul className="space-y-2 pt-2 border-t border-[#00ff66]/25 text-xs text-slate-100 font-light">
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">★</span>
                      <span>
                        <strong className="text-[#8affb8] font-medium">
                          Includes the Full $9.99 Digital Edition + All 6 Free
                          Digital Bonuses
                        </strong>{" "}
                        (Instant Download Today)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Annotated Chapter Note-Keeping Edition
                        </strong>{" "}
                        — Wide marginalia columns + structured End-of-Chapter
                        Field Note &amp; Trade Thesis log pages in every chapter
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Heavyweight Full-Color Trade Paperback
                        </strong>{" "}
                        with crisp figures, tables &amp; write-friendly matte
                        paper
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Printed CE70 &amp; Nine-Era Reference Bookmark Card
                        </strong>{" "}
                        shipped inside your copy
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#00ff66] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Series 100–400 Practice Exam &amp; Desk Drill Workbook
                        </strong>{" "}
                        + Personal Collection Audit Tracker
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() =>
                    openCheckout(
                      "Annotated Study Paperback + Chapter Notes & Add-Ons",
                      "$19.99"
                    )
                  }
                  className="w-full py-3 rounded text-slate-950 font-mono text-xs uppercase tracking-widest font-bold transition-all cursor-pointer hover:brightness-110"
                  style={{
                    background:
                      "linear-gradient(90deg, #8affb8 0%, #00ff66 55%, #10b981 100%)",
                    boxShadow: "0 0 18px rgba(0, 255, 102, 0.45)",
                  }}
                >
                  Order Annotated Paperback ($19.99)
                </button>
              </div>

              {/* TIER 3: $49.99 Hardcover Textbook Collector's Edition — ALL ADD-ONS INCLUDED */}
              <div className="p-6 rounded-xl bg-[#0a0f1e]/90 backdrop-blur-xl book-rim-gold flex flex-col justify-between space-y-6 relative ring-1 ring-[#ffd147]/60 shadow-[0_0_40px_rgba(251,191,36,0.16)]">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-[#ffd147] uppercase tracking-widest font-bold">
                      Tier 03 &bull; All Add-Ons Included
                    </span>
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-[#ffd147] text-slate-950">
                      Complete Vault (38% Off)
                    </span>
                  </div>
                  <h3 className="text-lg font-normal text-white uppercase tracking-wide">
                    Hardcover Textbook Edition
                  </h3>
                  <div className="text-3xl font-mono font-bold text-[#ffe066] flex items-baseline gap-2.5">
                    <span>$49.99</span>
                    <span className="text-xs font-mono line-through text-slate-400 font-normal">
                      $79.99
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-light">
                    The flagship gold-foil archival textbook—combining museum
                    print craft, annotated chapter study margins, and every
                    single digital &amp; physical add-on unlocked.
                  </p>

                  <ul className="space-y-2 pt-2 border-t border-[#ffd147]/30 text-xs text-slate-100 font-light">
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">★</span>
                      <span>
                        <strong className="text-[#ffe066] font-medium">
                          ALL Add-Ons From Digital ($9.99) + Annotated Paperback
                          ($19.99) Included
                        </strong>{" "}
                        (Instant Digital Access + Full Study Workbook)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          8.5&times;11&Prime; Smyth-Sewn Cloth Hardcover
                        </strong>{" "}
                        with embossed gold-foil midnight-navy cover, ribbon
                        marker, lay-flat desk binding &amp; annotated chapter
                        note pages
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Numbered First-Printing Archival Bookplate
                        </strong>{" "}
                        certified by Gregory D. Goyins
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Fold-Out 25-Firm &amp; 50-Certification Reference Map
                        </strong>{" "}
                        (All Five Areas of Excellence &amp; Licensing Tracks)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#ffd147] font-mono shrink-0">✓</span>
                      <span>
                        <strong className="text-white font-medium">
                          Season 1 Companion Audio Research Notes Bundle
                        </strong>{" "}
                        (<em>The Four-Color Vault</em> transcripts + Founding
                        Reader Tier-1 Beta Seat)
                      </span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={() =>
                    openCheckout(
                      "Hardcover Textbook Collector's Edition (All Add-Ons)",
                      "$49.99"
                    )
                  }
                  className="w-full py-3 rounded text-slate-950 font-mono text-xs uppercase tracking-widest font-bold transition-all cursor-pointer hover:brightness-110"
                  style={{
                    background:
                      "linear-gradient(90deg, #ffe066 0%, #fbbf24 55%, #d97706 100%)",
                    boxShadow: "0 0 18px rgba(251, 191, 36, 0.55)",
                  }}
                >
                  Reserve Hardcover + All Add-Ons ($49.99)
                </button>
              </div>
            </div>
          </section>

          {/* Actual 3-Page Magazine-Textbook Facsimile Reader (Pick 1 of 4 Free, Then Buy Book) */}
          <BookExcerptsShowcase onOpenCheckout={openCheckout} />
        </main>

        {/* Footer — Mirrors /podcasts */}
        <footer className="mt-16 mb-10 max-w-xl mx-auto px-6 py-4 rounded-xl border border-[#ffd147]/30 bg-[#060b14]/60 backdrop-blur-xl text-center text-xs uppercase tracking-widest text-slate-300 shadow-2xl">
          <p className="mb-1 text-slate-200">
            Panel Profits by Gregory D. Goyins &bull; Sequential Art Equities
          </p>
          <p className="text-slate-400 text-[10px]">
            Actuarial Ledger &bull; Zero Corporate Kickbacks &bull; Canonical
            Archive
          </p>
        </footer>
      </div>

      {/* Book Order Modal (Electric Icy Blue Rimlight) */}
      <BookOrderModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        selectedFormat={selectedFormat}
        price={selectedPrice}
      />
    </div>
  );
}
