"use client";

import React, { useState } from "react";
import { BOOK_EXCERPTS, BookExcerpt } from "@/lib/book/excerpts-data";

export function BookExcerptsShowcase({
  onOpenCheckout,
}: {
  onOpenCheckout: (format: string, price: string) => void;
}) {
  const [selectedExcerpt, setSelectedExcerpt] = useState<BookExcerpt>(
    BOOK_EXCERPTS[0]
  );
  const [pageViewMode, setPageViewMode] = useState<"all" | number>("all");
  const [activeModalExcerpt, setActiveModalExcerpt] =
    useState<BookExcerpt | null>(null);

  const handleSelectChapter = (excerpt: BookExcerpt) => {
    setSelectedExcerpt(excerpt);
    setPageViewMode("all");
    const readerEl = document.getElementById("book-sample-reader");
    if (readerEl) {
      readerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section id="excerpts-reader" className="pt-4 space-y-10">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#00ff66]/30">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded bg-emerald-950/60 border border-[#00ff66]/60 text-[#8affb8] text-[11px] font-mono tracking-widest uppercase">
            <span>◆</span> 3 FREE SAMPLE CHAPTERS // BOOK ONE FINAL PUBLICATION EDITION
          </div>
          <h2 className="text-2xl sm:text-3xl font-light text-white uppercase tracking-wide">
            Read Three Free Sample Chapters (Actual Typeset Pages)
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm max-w-3xl leading-relaxed font-light">
            Explore three cornerstone chapters directly from Gregory D.
            Goyins&apos;s final publication PDFs:{" "}
            <strong className="text-white">Chapter 1 (The Room Test)</strong>,{" "}
            <strong className="text-white">Chapter 5 (The Secular Temple)</strong>, and{" "}
            <strong className="text-white">Chapter 10 (The Twenty-Five Firms)</strong>.
            All three sample chapters are{" "}
            <strong className="text-[#8affb8]">100% free to read</strong>—no
            sign-up required.
          </p>
        </div>

        <span
          className="px-3 py-1.5 rounded text-[11px] font-mono font-bold uppercase tracking-wider shrink-0"
          style={{
            backgroundColor: "rgba(0, 255, 102, 0.16)",
            color: "#8affb8",
            border: "1px solid rgba(0, 255, 102, 0.7)",
          }}
        >
          3 / 3 FREE CHAPTERS UNLOCKED
        </span>
      </div>

      {/* 3-Chapter Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {BOOK_EXCERPTS.map((excerpt) => {
          const isActive = selectedExcerpt.id === excerpt.id;

          return (
            <div
              key={excerpt.id}
              onClick={() => handleSelectChapter(excerpt)}
              className={`group p-5 rounded-xl backdrop-blur-xl flex flex-col justify-between cursor-pointer transition-all ${
                isActive
                  ? "podcast-rim-green bg-[#04140c]/85"
                  : "podcast-rim-unlocked bg-[#060b14]/75 hover:bg-[#071522]/85"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="font-bold text-[#8affb8] uppercase tracking-wider">
                    {excerpt.chapter}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase"
                    style={
                      isActive
                        ? {
                            backgroundColor: "rgba(0, 255, 102, 0.22)",
                            color: "#8affb8",
                            border: "1px solid rgba(0, 255, 102, 0.75)",
                          }
                        : {
                            backgroundColor: "rgba(255, 209, 71, 0.14)",
                            color: "#ffe066",
                            border: "1px solid rgba(255, 209, 71, 0.45)",
                          }
                    }
                  >
                    {isActive ? "READING NOW" : "FREE SAMPLE"}
                  </span>
                </div>

                <h3 className="text-base font-normal text-white uppercase tracking-wide leading-snug group-hover:text-[#8affb8] transition-colors">
                  {excerpt.title}
                </h3>

                <div className="text-xs text-emerald-300/90 font-light tracking-wide">
                  {excerpt.subtitle}
                </div>

                <p className="text-xs text-slate-300 font-light leading-relaxed line-clamp-3">
                  {excerpt.summary}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/70 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-slate-400">
                  3 Pages &bull; {excerpt.readTime}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedExcerpt(excerpt);
                    setActiveModalExcerpt(excerpt);
                  }}
                  className="px-3 py-1.5 rounded text-slate-950 font-mono font-bold text-[11px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer hover:brightness-110"
                  style={{
                    backgroundColor: "#00ff66",
                    boxShadow: "0 0 12px rgba(0, 255, 102, 0.45)",
                  }}
                >
                  <span>📖</span> READ FREE
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline High-Resolution Typeset Page Reader */}
      <div id="book-sample-reader" className="scroll-mt-20">
        <div className="p-5 sm:p-7 rounded-xl bg-[#050c12]/88 backdrop-blur-2xl relative overflow-hidden podcast-rim-green space-y-6">
          <div className="flex flex-col lg:flex-row gap-5 items-start justify-between border-b border-white/10 pb-5">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span
                  className="px-2.5 py-0.5 rounded font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: "rgba(0, 255, 102, 0.18)",
                    color: "#8affb8",
                    border: "1px solid rgba(0, 255, 102, 0.75)",
                  }}
                >
                  FREE SAMPLE READER
                </span>
                <span className="px-2 py-0.5 rounded bg-amber-950/70 border border-[#ffd147]/50 text-[#ffe066] font-bold uppercase">
                  {selectedExcerpt.volume} &bull; {selectedExcerpt.chapter}
                </span>
                <span className="text-slate-300">
                  {selectedExcerpt.pagesInTextbook}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-light text-white uppercase tracking-wide">
                {selectedExcerpt.title}
              </h3>
              <blockquote className="border-l-2 border-[#00ff66] pl-4 py-1 italic text-slate-100 text-xs sm:text-sm font-serif bg-black/40 rounded-r">
                &ldquo;{selectedExcerpt.quote}&rdquo;
              </blockquote>
            </div>

            <button
              type="button"
              onClick={() => setActiveModalExcerpt(selectedExcerpt)}
              className="px-5 py-2.5 rounded text-slate-950 font-mono font-bold uppercase tracking-wider text-xs transition-all flex items-center gap-2 cursor-pointer hover:brightness-110 shrink-0"
              style={{
                backgroundColor: "#00ff66",
                boxShadow: "0 0 16px rgba(0, 255, 102, 0.65)",
              }}
            >
              <span>📖</span> FULL-SCREEN READER
            </button>
          </div>

          {/* Page Navigation Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-black/70 border border-[#00ff66]/45">
            <div className="text-[11px] font-mono uppercase tracking-widest text-[#8affb8] font-bold">
              Actual Typeset Publication Pages &bull; {selectedExcerpt.chapter}{" "}
              ({selectedExcerpt.pagesInTextbook})
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setPageViewMode("all")}
                className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                  pageViewMode === "all"
                    ? "bg-[#00ff66] text-slate-950 border-[#00ff66] font-bold"
                    : "bg-slate-950/80 text-slate-300 border-white/15 hover:border-[#00ff66]/60"
                }`}
              >
                All {selectedExcerpt.renderedPageImages.length} Pages
              </button>
              {selectedExcerpt.renderedPageImages.map((pg, idx) => (
                <button
                  key={pg.pageNumber}
                  type="button"
                  onClick={() => setPageViewMode(idx)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
                    pageViewMode === idx
                      ? "bg-[#00ff66] text-slate-950 border-[#00ff66] font-bold"
                      : "bg-slate-950/80 text-slate-300 border-white/15 hover:border-[#00ff66]/60"
                  }`}
                >
                  Page {idx + 1} (p.{pg.pageNumber})
                </button>
              ))}
            </div>
          </div>

          {/* Authentic High-Res Typeset Textbook Sheets */}
          <div className="space-y-8">
            {(pageViewMode === "all"
              ? selectedExcerpt.renderedPageImages.map((pg, idx) => ({
                  pg,
                  idx,
                }))
              : [
                  {
                    pg: selectedExcerpt.renderedPageImages[pageViewMode],
                    idx: pageViewMode,
                  },
                ]
            )
              .filter((item) => Boolean(item.pg))
              .map(({ pg, idx }) => (
                <figure key={pg.src} className="max-w-4xl mx-auto space-y-2.5">
                  <div className="flex items-center justify-between gap-2 px-1 text-[11px] font-mono text-slate-300">
                    <span className="text-[#8affb8] font-bold uppercase tracking-wider">
                      PAGE {idx + 1} OF{" "}
                      {selectedExcerpt.renderedPageImages.length} &bull; p.{" "}
                      {pg.pageNumber}
                    </span>
                    <span className="text-slate-400 truncate">{pg.label}</span>
                  </div>
                  <div
                    onClick={() => setActiveModalExcerpt(selectedExcerpt)}
                    title="Click to open full-screen textbook reader"
                    className="rounded-lg overflow-hidden bg-white shadow-[0_24px_60px_rgba(0,0,0,0.9)] ring-1 ring-white/25 cursor-zoom-in transition-transform duration-200 hover:scale-[1.005]"
                  >
                    <img
                      src={pg.src}
                      alt={pg.label}
                      className="w-full h-auto block"
                      loading={idx === 0 ? "eager" : "lazy"}
                    />
                  </div>
                </figure>
              ))}
          </div>
        </div>
      </div>

      {/* Full Book One Upgrade Banner */}
      <div
        id="book-purchase-gate"
        className="p-8 sm:p-10 rounded-2xl bg-[#040d18]/90 backdrop-blur-2xl relative overflow-hidden unlock-rim-ice"
      >
        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-mono font-bold uppercase tracking-widest"
            style={{
              backgroundColor: "rgba(0, 184, 255, 0.16)",
              color: "#38e2ff",
              border: "1px solid rgba(0, 200, 255, 0.75)",
              boxShadow: "0 0 10px rgba(0, 174, 255, 0.45)",
            }}
          >
            <span>📚</span> FULL 11-CHAPTER BOOK ONE EDITION AVAILABLE NOW
          </div>
          <h3 className="text-2xl sm:text-3xl font-light text-white uppercase tracking-wide">
            Own Gregory D. Goyins&apos;s Complete Book One Edition
          </h3>
          <p className="text-xs sm:text-sm text-cyan-100/85 font-light leading-relaxed">
            Loved the three free chapters? Unlock all{" "}
            <strong className="text-white">
              11 publication chapters &amp; 1,000+ illustrated pages
            </strong>
            —complete with BDAI worksheets, the full 70-seat CE70 reference
            ledger, and study add-ons—in{" "}
            <strong className="text-white">Digital ($9.99)</strong>,{" "}
            <strong className="text-white">
              Annotated Study Paperback ($19.99)
            </strong>
            , or{" "}
            <strong className="text-white">
              All-Access Hardcover Textbook ($49.99)
            </strong>
            .
          </p>

          <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onOpenCheckout("Digital Edition + Full Bonus Suite", "$9.99")
              }
              className="w-full sm:w-auto px-6 py-3.5 rounded-lg text-[#03101a] font-mono font-bold uppercase tracking-widest text-xs transition-all hover:brightness-110 cursor-pointer"
              style={{
                background:
                  "linear-gradient(90deg, #00e5ff 0%, #00b8ff 52%, #0084ff 100%)",
                boxShadow: "0 0 18px rgba(0, 174, 255, 0.65)",
              }}
            >
              DIGITAL + BONUSES ($9.99)
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenCheckout(
                  "Annotated Study Paperback + Chapter Notes & Add-Ons",
                  "$19.99"
                )
              }
              className="w-full sm:w-auto px-5 py-3.5 rounded-lg bg-[#040c18] hover:bg-emerald-950/60 text-[#8affb8] border border-[#00ff66]/60 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer"
            >
              ANNOTATED PAPERBACK ($19.99)
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenCheckout(
                  "Hardcover Textbook Collector's Edition (All Add-Ons)",
                  "$49.99"
                )
              }
              className="w-full sm:w-auto px-5 py-3.5 rounded-lg bg-[#040c18] hover:bg-amber-950/60 text-[#ffe066] border border-[#ffd147]/65 font-mono font-bold uppercase tracking-widest text-xs transition-all cursor-pointer"
            >
              HARDCOVER TEXTBOOK ($49.99)
            </button>
          </div>

          <div className="text-[10px] font-mono text-cyan-200/70 pt-1 uppercase tracking-wider">
            Instant PDF + EPUB + Kindle + 6 Free Digital Add-Ons &bull; Every
            Print Edition Includes Instant Digital Access
          </div>
        </div>
      </div>

      {/* Full-Screen Modal Reader Overlay */}
      {activeModalExcerpt && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-[#050b14] podcast-rim-green overflow-hidden my-auto">
            <div className="p-5 sm:p-6 border-b border-white/10 bg-[#07111e] flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-[#8affb8] uppercase tracking-wider font-bold">
                  {activeModalExcerpt.volume} &bull;{" "}
                  {activeModalExcerpt.chapter} &bull;{" "}
                  {activeModalExcerpt.pagesInTextbook}
                </div>
                <h3 className="text-xl sm:text-2xl font-light text-white uppercase tracking-wide mt-1">
                  {activeModalExcerpt.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalExcerpt(null)}
                className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm font-mono transition-colors cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-5 sm:p-7 overflow-y-auto space-y-6">
              {activeModalExcerpt.renderedPageImages.map((pg, idx) => (
                <figure key={pg.src} className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                    <span className="text-[#8affb8] font-bold uppercase">
                      PAGE {idx + 1} OF{" "}
                      {activeModalExcerpt.renderedPageImages.length} &bull; p.{" "}
                      {pg.pageNumber}
                    </span>
                    <span className="text-slate-400 truncate">{pg.label}</span>
                  </div>
                  <div className="rounded-lg overflow-hidden bg-white shadow-2xl ring-1 ring-white/25">
                    <img
                      src={pg.src}
                      alt={pg.label}
                      className="w-full h-auto block"
                    />
                  </div>
                </figure>
              ))}
            </div>

            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#07111e] flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs font-mono text-slate-400">
                Panel Profits by Gregory D. Goyins &bull; Official Book One
                Publication Edition
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModalExcerpt(null);
                    onOpenCheckout(
                      "Digital Edition + Full Bonus Suite",
                      "$9.99"
                    );
                  }}
                  className="px-5 py-2 rounded text-[#03101a] font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
                  style={{
                    background:
                      "linear-gradient(90deg, #00e5ff 0%, #00b8ff 52%, #0084ff 100%)",
                  }}
                >
                  Buy Full Book ($9.99)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModalExcerpt(null)}
                  className="px-4 py-2 rounded bg-white/10 hover:bg-white/20 text-white font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
