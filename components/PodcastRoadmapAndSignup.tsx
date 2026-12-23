"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, CheckCircle2, ArrowRight, Mic } from "lucide-react";

const LATEST_BY_SHOW = [
  {
    show: "The Four-Color Vault · Season 1",
    ep: "S1 · EP 24",
    tieIn: "Book One · Chapters 1–24 Finale",
    title: "The Final Assertion: Measuring Comics Against Comics",
    summary:
      "Marcus Vance and Dr. Elena Rostovo close Season 1 with the six native laws of comic valuation, the CE70 Sovereign Index, PPIX 100, and the Five-Pillar Final Assertion.",
    href: "/market/silver-age-keys",
    linkLabel: "View Silver Age & CE70 Keys",
    secondaryHref: "/book#book-one",
    secondaryLabel: "Book One",
  },
  {
    show: "The Four-Color Vault · Season 2",
    ep: "S2 · EP 08",
    tieIn: "Book Two · Institutional Financial Civilization",
    title: "Inside the Machine: How Twenty-Five Firms Move a Crash",
    summary:
      "How 25 institutional firms across five tiers navigate thin-float squeezes, crisis-day escalation chains, and Tier 1 capital adequacy under dual shocks.",
    href: "/equities",
    linkLabel: "Open Equities Trading Floor",
    secondaryHref: "/book#book-two",
    secondaryLabel: "Book Two",
  },
  {
    show: "The Four-Color Vault · Special Broadcasts",
    ep: "SPECIAL 05",
    tieIn: "Book Three · Empirical Valuation & Underwriting",
    title: "The Raw-to-Slab Arb: Markov Grading Odds & Margin of Safety",
    summary:
      "Walkthrough of raw-to-slab replacement cost underwriting, CGC 115-slot census transition odds, and conservative bin-buying thresholds.",
    href: "/comics/4991236",
    linkLabel: "Inspect ASM #252 Tear Sheet",
    secondaryHref: "/screeners",
    secondaryLabel: "Supply Screeners",
  },
  {
    show: "Panel Profits Quantitative Briefing",
    ep: "QUANT · EP 04",
    tieIn: "Book Four · Supply Physics & Derivatives Manual",
    title: "Comic Derivatives: Forward Carry, Options & Market Regimes",
    summary:
      "Translating 9-era survival rates and Newsstand/CPV channel multipliers into 3M/6M/12M forward carry curves, 30-day event options, and $VPP volatility regimes.",
    href: "/market/copper-age-keys",
    linkLabel: "Explore Copper Age Keys",
    secondaryHref: "/book#book-four",
    secondaryLabel: "Book Four",
  },
];

const ERA_OPTIONS = [
  "All Shows & Quantitative Briefings",
  "The Four-Color Vault · Season 1 (Historical Eras)",
  "The Four-Color Vault · Season 2 (Exchange Civilization)",
  "Special Broadcasts (Grading EV & Attrition Math)",
  "Quantitative Briefing (Book 4 & Derivatives)",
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
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 space-y-8">
      {/* Interactive Episode Alerts & Show Notes Signup (Directly Above Lineup) */}
      <div className="rounded-3xl border border-cyan-400/30 bg-[#040d18]/85 backdrop-blur-xl p-6 sm:p-8 shadow-2xl max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <div className="text-[11px] font-mono uppercase tracking-widest text-cyan-300 font-bold">
            Free Quantitative Dispatch
          </div>
          <h3 className="text-2xl font-serif font-bold text-white mt-1">
            Get New Episode Alerts &amp; Show Notes
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
            Receive new episode drops across all four Panel Profits shows, downloadable 115-slot census tear sheets, and show notes.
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

      {/* Latest Episodes by Show (Focused Lineup) */}
      <div className="rounded-3xl border border-emerald-500/25 bg-[#060d18]/75 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5 mb-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
              <Mic className="h-3.5 w-3.5" />
              <span>Current Broadcast Lineup</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mt-1">
              Latest Episodes by Show
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            4 Active Shows · Latest Episode Per Series
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LATEST_BY_SHOW.map((item) => (
            <div
              key={item.ep}
              className="rounded-2xl border border-white/10 bg-[#040914]/85 p-5 flex flex-col justify-between hover:border-emerald-400/50 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-widest mb-1.5">
                  <span className="text-emerald-400 font-bold">{item.show}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-bold">
                    {item.ep}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-cyan-300 mb-2">
                  {item.tieIn}
                </div>
                <h3 className="text-base font-serif font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3 text-[11px] font-mono">
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 font-semibold"
                >
                  <span>{item.linkLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={item.secondaryHref}
                  className="text-slate-400 hover:text-amber-300"
                >
                  {item.secondaryLabel}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
