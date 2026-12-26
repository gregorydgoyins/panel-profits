"use client";

import React, { useState } from "react";
import { MessageSquarePlus, X, CheckCircle2, Send } from "lucide-react";

const TESTABLE_PAGES = [
  "/comics/4991236 (ASM #252 Tear Sheet)",
  "/screeners (Market Screener)",
  "/bin-radar (Mobile Bin Radar)",
  "/portfolio-audit (Portfolio Audit)",
  "/watchlist (Target Price Watchlist)",
  "/book (Book & Manuscript)",
  "/donate (Donations & Sponsors)",
  "/podcasts (Podcasts & Roadmap)",
  "/beta (Beta Access)",
  "Other / General",
];

const CATEGORIES = [
  "Bug / Broken Link",
  "Data / Census Accuracy",
  "UI / UX Polish",
  "Feature Request",
  "General Tire-Kicker Notes",
];

export function BetaFeedbackDrawer() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [pageTested, setPageTested] = useState(TESTABLE_PAGES[0]);
  const [feedbackCategory, setFeedbackCategory] = useState(CATEGORIES[0]);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim()) return;
    setSubmitting(true);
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
        throw new Error(data.error || "Unable to submit feedback.");
      }
      setSubmitted(true);
      setFeedbackMessage("");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Unable to submit feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  React.useEffect(() => {
    const onOpen = () => {
      setSubmitted(false);
      setErrorMsg("");
      setOpen(true);
    };
    window.addEventListener("cbse-open-feedback", onOpen);
    return () => window.removeEventListener("cbse-open-feedback", onOpen);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSubmitted(false);
          setErrorMsg("");
          setOpen(true);
        }}
        className="hidden lg:flex fixed bottom-5 right-5 z-40 items-center gap-2 rounded-full border border-[#38f6ff]/50 bg-[#040d18]/90 px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-[#38f6ff] shadow-[0_0_20px_rgba(56,246,255,0.28)] backdrop-blur-xl transition-all hover:border-[#38f6ff] hover:bg-[#07192d] hover:text-white cursor-pointer"
        aria-label="Open Beta Feedback Drawer"
      >
        <MessageSquarePlus className="h-4 w-4" />
        <span>Beta Feedback</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#38f6ff]/40 bg-[#060d18] p-6 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-[#38f6ff]">
                  Panel Profits v5 Beta Loop
                </div>
                <h3 className="text-lg font-serif font-bold text-white">
                  Submit Beta Feedback
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto" />
                <h4 className="text-base font-serif font-bold text-white">
                  Feedback Logged in Supabase
                </h4>
                <p className="text-xs text-slate-300">
                  Thank you for kicking the tires. Your report has been saved for the engineering team.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-lg bg-[#38f6ff] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-950 hover:brightness-110 cursor-pointer"
                >
                  Back to Terminal
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {errorMsg && (
                  <div className="rounded border border-red-500/50 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-300 mb-1">
                    Page Tested
                  </label>
                  <select
                    value={pageTested}
                    onChange={(e) => setPageTested(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#040a14] px-3 py-2 text-xs text-white focus:border-[#38f6ff] focus:outline-none"
                  >
                    {TESTABLE_PAGES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={feedbackCategory}
                    onChange={(e) => setFeedbackCategory(e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#040a14] px-3 py-2 text-xs text-white focus:border-[#38f6ff] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-300 mb-1">
                    Your Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="collector@example.com"
                    className="w-full rounded-lg border border-white/15 bg-[#040a14] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#38f6ff] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-slate-300 mb-1">
                    Feedback / Bug Details
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    placeholder="Tell us what worked, what felt off, or any pricing/census mismatch..."
                    className="w-full rounded-lg border border-white/15 bg-[#040a14] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#38f6ff] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#38f6ff] py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-slate-950 hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{submitting ? "Submitting..." : "Send Beta Feedback"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
