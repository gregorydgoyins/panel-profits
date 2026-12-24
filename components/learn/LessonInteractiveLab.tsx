"use client";

import React, { useEffect, useState } from "react";
import { Calculator, CheckCircle2, Circle, Sparkles } from "lucide-react";
import type { LabMode, LearnQuizQuestion } from "@/lib/learn/curriculum";

interface LessonInteractiveLabProps {
  lessonSlug: string;
  labMode?: LabMode;
  quiz: LearnQuizQuestion[];
}

export function LessonInteractiveLab({
  lessonSlug,
  labMode = "COMIC_BMAX",
  quiz,
}: LessonInteractiveLabProps) {
  const storageKey = `pp_learn_completed_${lessonSlug}`;
  const [completed, setCompleted] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  // Mode 1: COMIC_BMAX
  const [fmv98, setFmv98] = useState("450");
  const [gradingFee, setGradingFee] = useState("45");

  // Mode 2: FINRA_BOND_PARITY (Tax-Equivalent Yield)
  const [muniYield, setMuniYield] = useState("4.08");
  const [taxBracket, setTaxBracket] = useState("32");

  // Mode 3: CFA_TVM_NPV (Present Value)
  const [futureVal, setFutureVal] = useState("10000");
  const [discountRate, setDiscountRate] = useState("8");
  const [yearsN, setYearsN] = useState("5");

  // Mode 4: WEALTH_AFTER_TAX (After-Tax Real Return)
  const [preTaxReturn, setPreTaxReturn] = useState("7.5");
  const [effTaxRate, setEffTaxRate] = useState("24");
  const [inflationRate, setInflationRate] = useState("2.5");

  // Mode 5: RISK_VAR_SHARPE (1-Day 99% Parametric VaR)
  const [portfolioUsd, setPortfolioUsd] = useState("1000000");
  const [annualVol, setAnnualVol] = useState("18");

  useEffect(() => {
    try {
      setCompleted(window.localStorage.getItem(storageKey) === "1");
    } catch {
      // Ignore storage restrictions
    }
  }, [storageKey]);

  const toggleCompleted = () => {
    const next = !completed;
    setCompleted(next);
    try {
      window.localStorage.setItem(storageKey, next ? "1" : "0");
    } catch {
      // Ignore storage restrictions
    }
  };

  const p98 = Number(fmv98);
  const fee = Number(gradingFee);
  const bMax =
    Number.isFinite(p98) && p98 > 0 && Number.isFinite(fee) && fee >= 0
      ? Math.max(0, p98 * 0.5 - fee)
      : null;

  const yMuni = Number(muniYield);
  const tFed = Number(taxBracket) / 100;
  const tey =
    Number.isFinite(yMuni) && yMuni >= 0 && Number.isFinite(tFed) && tFed >= 0 && tFed < 1
      ? yMuni / (1 - tFed)
      : null;

  const fv = Number(futureVal);
  const rDisc = Number(discountRate) / 100;
  const nYrs = Number(yearsN);
  const pv =
    Number.isFinite(fv) && fv >= 0 && Number.isFinite(rDisc) && rDisc > -1 && Number.isFinite(nYrs) && nYrs >= 0
      ? fv / Math.pow(1 + rDisc, nYrs)
      : null;

  const rPre = Number(preTaxReturn) / 100;
  const tEff = Number(effTaxRate) / 100;
  const inf = Number(inflationRate) / 100;
  const realAfterTax =
    Number.isFinite(rPre) && Number.isFinite(tEff) && Number.isFinite(inf) && inf > -1
      ? (((1 + rPre * (1 - tEff)) / (1 + inf)) - 1) * 100
      : null;

  const port = Number(portfolioUsd);
  const annV = Number(annualVol) / 100;
  const var99 =
    Number.isFinite(port) && port >= 0 && Number.isFinite(annV) && annV >= 0
      ? port * 2.3263 * (annV / Math.sqrt(252))
      : null;

  const labTitleMap: Record<LabMode, string> = {
    COMIC_BMAX: "Interactive Desk Lab: Max Safe Raw Buy (B_max)",
    FINRA_BOND_PARITY: "Interactive Desk Lab: Municipal Tax-Equivalent Yield (TEY)",
    CFA_TVM_NPV: "Interactive Desk Lab: Discounted Present Value (PV)",
    WEALTH_AFTER_TAX: "Interactive Desk Lab: After-Tax Real Return (Fisher)",
    RISK_VAR_SHARPE: "Interactive Desk Lab: 1-Day 99% Parametric VaR",
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-emerald-500/30 bg-[#0B0E15] p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              {labTitleMap[labMode]}
            </h3>
          </div>
          <button
            type="button"
            onClick={toggleCompleted}
            className={`inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono transition-colors ${
              completed
                ? "border-emerald-500/60 bg-emerald-950/60 text-emerald-300"
                : "border-slate-700 bg-slate-900 text-slate-300 hover:border-cyan-500/50"
            }`}
          >
            {completed ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span>Lesson Completed</span>
              </>
            ) : (
              <>
                <Circle className="h-3.5 w-3.5 text-slate-400" />
                <span>Mark Complete</span>
              </>
            )}
          </button>
        </div>

        {labMode === "COMIC_BMAX" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Verified CGC 9.8 FMV ($)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={fmv98}
                onChange={(e) => setFmv98(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Grading &amp; Shipping ($)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={gradingFee}
                onChange={(e) => setGradingFee(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <div className="rounded border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] uppercase text-emerald-300">Max Safe Raw Buy (B_max)</span>
              <span className="text-lg font-bold text-emerald-200 tabular-nums">
                {bMax !== null ? `$${bMax.toFixed(2)}` : "—"}
              </span>
            </div>
          </div>
        )}

        {labMode === "FINRA_BOND_PARITY" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Municipal Yield (%)</span>
              <input
                type="number"
                min="0"
                step="0.05"
                value={muniYield}
                onChange={(e) => setMuniYield(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Federal Tax Bracket (%)</span>
              <input
                type="number"
                min="0"
                max="50"
                step="1"
                value={taxBracket}
                onChange={(e) => setTaxBracket(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <div className="rounded border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] uppercase text-emerald-300">Tax-Equivalent Yield</span>
              <span className="text-lg font-bold text-emerald-200 tabular-nums">
                {tey !== null ? `${tey.toFixed(2)}%` : "—"}
              </span>
            </div>
          </div>
        )}

        {labMode === "CFA_TVM_NPV" && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Future Cash Flow ($)</span>
              <input
                type="number"
                min="0"
                step="100"
                value={futureVal}
                onChange={(e) => setFutureVal(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Discount Rate (%)</span>
              <input
                type="number"
                step="0.25"
                value={discountRate}
                onChange={(e) => setDiscountRate(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Horizon (Years)</span>
              <input
                type="number"
                min="0"
                step="1"
                value={yearsN}
                onChange={(e) => setYearsN(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <div className="rounded border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] uppercase text-emerald-300">Present Value (PV)</span>
              <span className="text-lg font-bold text-emerald-200 tabular-nums">
                {pv !== null ? `$${pv.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
              </span>
            </div>
          </div>
        )}

        {labMode === "WEALTH_AFTER_TAX" && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Pre-Tax Return (%)</span>
              <input
                type="number"
                step="0.1"
                value={preTaxReturn}
                onChange={(e) => setPreTaxReturn(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Effective Tax (%)</span>
              <input
                type="number"
                min="0"
                max="60"
                step="1"
                value={effTaxRate}
                onChange={(e) => setEffTaxRate(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Inflation (%)</span>
              <input
                type="number"
                step="0.1"
                value={inflationRate}
                onChange={(e) => setInflationRate(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <div className="rounded border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] uppercase text-emerald-300">After-Tax Real Yield</span>
              <span className="text-lg font-bold text-emerald-200 tabular-nums">
                {realAfterTax !== null ? `${realAfterTax.toFixed(2)}%` : "—"}
              </span>
            </div>
          </div>
        )}

        {labMode === "RISK_VAR_SHARPE" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Portfolio Notional ($)</span>
              <input
                type="number"
                min="0"
                step="10000"
                value={portfolioUsd}
                onChange={(e) => setPortfolioUsd(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] uppercase text-slate-400 block">Annualized Volatility (%)</span>
              <input
                type="number"
                min="0"
                step="0.5"
                value={annualVol}
                onChange={(e) => setAnnualVol(e.target.value)}
                className="min-h-[44px] w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
              />
            </label>
            <div className="rounded border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] uppercase text-emerald-300">1-Day 99% VaR</span>
              <span className="text-lg font-bold text-emerald-200 tabular-nums">
                {var99 !== null ? `$${var99.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "—"}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Mastery Check */}
      {quiz.length > 0 && (
        <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
                Scenario Check ({quiz.length} Questions)
              </h3>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              Score:{" "}
              <strong className="text-emerald-300">
                {
                  Object.entries(selectedAnswers).filter(
                    ([idx, ans]) => quiz[Number(idx)]?.correctIndex === ans
                  ).length
                }
              </strong>{" "}
              / {Object.keys(selectedAnswers).length} answered
            </span>
          </div>
          {quiz.map((q, qIdx) => {
            const chosen = selectedAnswers[qIdx];
            const isAnswered = chosen !== undefined;
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={qIdx} className="space-y-2.5">
                <p className="text-sm font-medium text-slate-100">{q.prompt}</p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                      }
                      className={`w-full min-h-[44px] text-left rounded-lg border px-3.5 py-2 text-xs transition-colors ${
                        chosen === optIdx
                          ? optIdx === q.correctIndex
                            ? "border-emerald-500/60 bg-emerald-950/40 text-emerald-200"
                            : "border-rose-500/60 bg-rose-950/40 text-rose-200"
                          : "border-slate-800 bg-[#080B12] text-slate-300 hover:border-cyan-500/40"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {isAnswered && (
                  <p
                    className={`text-xs rounded border px-3 py-2 ${
                      isCorrect
                        ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-300"
                        : "border-amber-500/30 bg-amber-950/20 text-amber-200"
                    }`}
                  >
                    {isCorrect ? "Correct: " : "Review: "}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
