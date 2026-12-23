"use client";

import React, { useState } from "react";
import { CheckCircle2, Bug, Send } from "lucide-react";

const PAGE_OPTIONS = [
  "/comics/4991236 (ASM #252 Tear Sheet)",
  "/screeners (4-Tab Market Screener)",
  "/bin-radar (Mobile Bin Radar)",
  "/portfolio-audit (Portfolio Audit)",
  "/watchlist (Target Price Watchlist)",
  "/book (Book & Manuscript)",
  "/donate (Donations & Sponsors)",
  "/podcasts (Podcasts & Roadmap)",
  "/beta (Beta Access)",
];

const FEEDBACK_CATEGORIES = [
  "Bug / Broken Link",
  "Data / Census Accuracy",
  "UI / UX Feedback",
  "Feature Request",
  "Tire-Kicker General Notes",
];

export function BetaFeedbackFormCard() {
  const [email, setEmail] = useState("");
  const [pageTested, setPageTested] = useState(PAGE_OPTIONS[0]);
  const [feedbackCategory, setFeedbackCategory] = useState(FEEDBACK_CATEGORIES[0]);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/public/beta-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "FEEDBACK",
          email: email.trim() || undefined,
          pageTested,
          feedbackCategory,
          feedbackMessage: feedbackMessage.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to submit beta feedback.");
      }
      setSubmitted(true);
      setFeedbackMessage("");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit beta feedback."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="beta-feedback-form"
      className="py-12 px-6 max-w-3xl mx-auto"
    >
      <div className="rounded-2xl border border-[#38f6ff]/35 bg-[#040d18]/85 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl">
        <div className="mb-5">
          <div className="text-[11px] font-mono uppercase tracking-widest text-[#38f6ff] font-bold">
            Active Tester Feedback Loop
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2 mt-1">
            <Bug className="w-5 h-5 text-[#38f6ff]" />
            <span>Submit Beta Feedback / Bug Report</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Kicking the tires on our tear sheets, screeners, or bin radar? Select the page you tested and send structured notes directly to our engineering ledger.
          </p>
        </div>

        {submitted ? (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/35 p-6 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-lg font-serif font-bold text-white">
              Feedback Recorded
            </h3>
            <p className="text-xs text-slate-300">
              Your report has been saved to <code className="text-emerald-300">beta_testers_feedback</code>. Thank you for helping sharpen Panel Profits v5.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="rounded-lg border border-emerald-400/40 px-4 py-2 text-xs font-mono text-emerald-300 hover:bg-emerald-950/50 cursor-pointer"
            >
              Submit Another Note
            </button>
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded bg-red-900/30 border border-red-500/50 text-red-200 text-xs">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/80 mb-1">
                  Page Tested
                </label>
                <select
                  value={pageTested}
                  onChange={(e) => setPageTested(e.target.value)}
                  className="w-full bg-[#040c18] border border-cyan-400/25 rounded px-3 py-2.5 text-white text-xs focus:outline-none focus:border-[#38f6ff]"
                >
                  {PAGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/80 mb-1">
                  Category
                </label>
                <select
                  value={feedbackCategory}
                  onChange={(e) => setFeedbackCategory(e.target.value)}
                  className="w-full bg-[#040c18] border border-cyan-400/25 rounded px-3 py-2.5 text-white text-xs focus:outline-none focus:border-[#38f6ff]"
                >
                  {FEEDBACK_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/80 mb-1">
                Tester Email (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tester@domain.com"
                className="w-full bg-[#040c18] border border-cyan-400/25 rounded px-4 py-2 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-cyan-100/80 mb-1">
                Feedback or Bug Details
              </label>
              <textarea
                rows={4}
                required
                value={feedbackMessage}
                onChange={(e) => setFeedbackMessage(e.target.value)}
                placeholder="Describe what you tested, expected vs. actual behavior, or any suggestions..."
                className="w-full bg-[#040c18] border border-cyan-400/25 rounded px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#38f6ff]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#38f6ff] py-3 text-xs font-mono font-bold uppercase tracking-widest text-[#03101a] hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? "Logging Feedback..." : "Submit Beta Feedback"}</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
