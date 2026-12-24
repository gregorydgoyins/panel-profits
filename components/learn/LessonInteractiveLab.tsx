"use client";

import React, { useEffect, useState } from "react";
import { Calculator, CheckCircle2, Circle, Sparkles } from "lucide-react";
import type { LearnQuizQuestion } from "@/lib/learn/curriculum";

interface LessonInteractiveLabProps {
  lessonSlug: string;
  quiz: LearnQuizQuestion[];
}

export function LessonInteractiveLab({ lessonSlug, quiz }: LessonInteractiveLabProps) {
  const storageKey = `pp_learn_completed_${lessonSlug}`;
  const [completed, setCompleted] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [fmv98, setFmv98] = useState("450");
  const [gradingFee, setGradingFee] = useState("45");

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

  return (
    <div className="space-y-6">
      {/* Mini B_max & Safety Margin Lab */}
      <section className="rounded-xl border border-emerald-500/30 bg-[#0B0E15] p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
              Interactive Desk Lab: Max Safe Raw Buy (B_max)
            </h3>
          </div>
          <button
            type="button"
            onClick={toggleCompleted}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-mono transition-colors ${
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <label className="space-y-1">
            <span className="text-[10px] uppercase text-slate-400 block">Verified CGC 9.8 FMV ($)</span>
            <input
              type="number"
              min="0"
              step="1"
              value={fmv98}
              onChange={(e) => setFmv98(e.target.value)}
              className="w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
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
              className="w-full rounded border border-slate-700 bg-[#070A10] px-3 py-2 text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </label>
          <div className="rounded border border-emerald-500/30 bg-emerald-950/20 px-3 py-2 flex flex-col justify-center">
            <span className="text-[10px] uppercase text-emerald-300">Max Safe Raw Buy (B_max)</span>
            <span className="text-lg font-bold text-emerald-200 tabular-nums">
              {bMax !== null ? `$${bMax.toFixed(2)}` : "—"}
            </span>
          </div>
        </div>
      </section>

      {/* Mastery Check */}
      {quiz.length > 0 && (
        <section className="rounded-xl border border-slate-800 bg-[#0B0E15] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
              Concept Mastery Check
            </h3>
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
                      className={`w-full text-left rounded-lg border px-3.5 py-2 text-xs transition-colors ${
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
