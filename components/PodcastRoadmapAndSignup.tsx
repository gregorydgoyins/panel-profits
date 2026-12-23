"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, CheckCircle2, BookOpen, ArrowRight } from "lucide-react";

const SEASON_1_ROADMAP = [
  {
    ep: "Ep. 01",
    era: "Platinum & Golden (< 1945)",
    title: "3.5%–5.76% Survival & Pulp Attrition",
    summary:
      "How WWII paper drives and 90%–92% post-sale attrition forged the CE70 sovereign keys (Action #1, Detective #27).",
    href: "/market/silver-age-keys",
  },
  {
    ep: "Ep. 02",
    era: "Atomic & Silver (1946–1969)",
    title: "Newsstand Spinner Racks & The 0.35% 9.8 Pool",
    summary:
      "Why 44% wholesale returns and 80% attrition leave Silver Age 9.8s structurally scarce across 115 CGC slots.",
    href: "/market/silver-age-keys",
  },
  {
    ep: "Ep. 03",
    era: "Bronze Age (1970–1983)",
    title: "The 1973 Direct Market Inflection",
    summary:
      "Direct non-returnable distribution (R = 0%) vs. 48% newsstand pulping, plus early Mark Jewelers & Whitman packs.",
    href: "/market/bronze-age-keys",
  },
  {
    ep: "Ep. 04",
    era: "Copper Age (1984–1991)",
    title: "Canadian Price Variants & Newsstand Multipliers",
    summary:
      "Decomposing ASM #252 (470,527 parent print run) across Direct (58%), Newsstand (42%), CPV (4.9%), and Mark Jewelers (1.5%).",
    href: "/market/canadian-price-variants",
  },
  {
    ep: "Ep. 05",
    era: "Modern & Independent (1992–2016)",
    title: "The Grading EV Playbook vs. Naive Subtraction",
    summary:
      "Why Invincible #87 (9.5% 9.8 yield) and Spider-Verse #6 (8.3% yield) punish raw buyers who ignore conditional Near-Mint+ odds.",
    href: "/market/raw-grading-arbitrage",
  },
  {
    ep: "Ep. 06",
    era: "Post-Modern & Derivatives (2017–Present)",
    title: "CE70, PPIX 100, Volatility ($VPP) & Options/Futures",
    summary:
      "Reading market regimes, forward cost-of-carry curves, and 30-day event options around theatrical catalysts.",
    href: "/screeners",
  },
];

const ERA_OPTIONS = [
  "All Nine Eras & Quantitative Playbook",
  "Golden & Silver Age Keys (< 1970)",
  "Bronze & Copper Age Newsstands / CPVs (1970–1991)",
  "Modern & Independent Grading EV Flips (1992–2016)",
  "Comic Derivatives, Options & Indices (CE70 / PPIX)",
];

export function PodcastRoadmapAndSignup() {
  const [email, setEmail] = useState("");
  const [preferredEraFocus, setPreferredEraFocus] = useState(ERA_OPTIONS[0]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/public/podcast-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          preferredEraFocus,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to subscribe.");
      }
      setSuccess(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to subscribe.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 space-y-10">
      {/* Season 1 Manuscript-Driven Episode Roadmap */}
      <div className="rounded-3xl border border-emerald-500/25 bg-[#060d18]/75 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5 mb-6">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
              Manuscript-Synchronized Curriculum
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
              Season 1 Episode Roadmap: Nine Eras &amp; Quantitative Rules
            </h2>
          </div>
          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-amber-300 hover:text-amber-200"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Read Companion Manuscript</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SEASON_1_ROADMAP.map((item) => (
            <Link
              key={item.ep}
              href={item.href}
              className="group rounded-2xl border border-white/10 bg-[#040914]/80 p-5 hover:border-emerald-400/50 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest mb-2">
                  <span className="text-emerald-400 font-bold">{item.ep}</span>
                  <span className="text-slate-400">{item.era}</span>
                </div>
                <h3 className="text-base font-serif font-bold text-white group-hover:text-emerald-300 transition-colors mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-emerald-300">
                <span>Explore Live Data Hub</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Interactive Episode Alerts & Show Notes Signup */}
      <div className="rounded-3xl border border-cyan-400/30 bg-[#040d18]/85 backdrop-blur-xl p-6 sm:p-8 shadow-2xl max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
            Free Quantitative Dispatch
          </div>
          <h3 className="text-2xl font-serif font-bold text-white mt-1">
            Get New Episode Alerts &amp; Show Notes
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
            Receive new Season 1 episode drops, downloadable 115-slot census tear sheets, and show notes straight from the Panel Profits manuscript.
          </p>
        </div>

        {success ? (
          <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/30 p-6 text-center space-y-2">
            <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto" />
            <div className="text-lg font-serif font-bold text-white">
              Subscribed to Episode Alerts
            </div>
            <p className="text-xs text-slate-300">
              We&apos;ve registered <strong className="text-white">{email}</strong> for{" "}
              <span className="text-emerald-300">{preferredEraFocus}</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubscribe} className="space-y-3">
            {errorMsg && (
              <div className="rounded border border-red-500/50 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {errorMsg}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="collector@domain.com"
                className="w-full rounded-xl border border-cyan-400/30 bg-[#030912] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-300 focus:outline-none"
              />
              <select
                value={preferredEraFocus}
                onChange={(e) => setPreferredEraFocus(e.target.value)}
                className="w-full rounded-xl border border-cyan-400/30 bg-[#030912] px-4 py-2.5 text-sm text-white focus:border-cyan-300 focus:outline-none"
              >
                {ERA_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 text-xs font-mono font-bold uppercase tracking-widest text-slate-950 hover:bg-emerald-300 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Mail className="h-4 w-4" />
              <span>{loading ? "Subscribing..." : "Get Episode Alerts & Show Notes"}</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
