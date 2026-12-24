"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, ShieldAlert, Terminal } from "lucide-react";
import type { SyllabusGateProblem } from "@/lib/learn/syllabus-engine";

export const LEARN_GATE_STORAGE_KEY = "pp_learn_gate_state_v1";

export interface LearnGateState {
  passedCourseIds: number[];
}

export function readLearnGateState(): LearnGateState {
  if (typeof window === "undefined") return { passedCourseIds: [] };
  try {
    const raw = window.localStorage.getItem(LEARN_GATE_STORAGE_KEY);
    if (!raw) return { passedCourseIds: [] };
    const parsed = JSON.parse(raw) as Partial<LearnGateState>;
    return {
      passedCourseIds: Array.isArray(parsed.passedCourseIds)
        ? parsed.passedCourseIds.filter((n) => typeof n === "number")
        : [],
    };
  } catch {
    return { passedCourseIds: [] };
  }
}

export function writeLearnGateState(state: LearnGateState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LEARN_GATE_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent("pp-learn-gate-updated"));
  } catch {
    // Ignore storage restrictions
  }
}

interface ClassGateExamProps {
  courseId: number;
  prerequisiteCourseId: number | null;
  prerequisiteCourseTitle: string | null;
  gateExam: SyllabusGateProblem;
  gainedAbilities: string[];
  shedProtections: string[];
}

export function ClassGateExam({
  courseId,
  prerequisiteCourseId,
  prerequisiteCourseTitle,
  gateExam,
  gainedAbilities,
  shedProtections,
}: ClassGateExamProps) {
  const [passedIds, setPassedIds] = useState<number[]>([]);
  const [mounted, setMounted] = useState(false);
  const [answerInput, setAnswerInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setMounted(true);
    setPassedIds(readLearnGateState().passedCourseIds);
    const onUpdate = () => setPassedIds(readLearnGateState().passedCourseIds);
    window.addEventListener("pp-learn-gate-updated", onUpdate);
    return () => window.removeEventListener("pp-learn-gate-updated", onUpdate);
  }, []);

  const isPrerequisiteMet =
    prerequisiteCourseId === null || passedIds.includes(prerequisiteCourseId);
  const isPassed = passedIds.includes(courseId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPrerequisiteMet) return;

    const cleaned = Number(answerInput.replace(/[$,%\s]/g, ""));
    if (!Number.isFinite(cleaned)) {
      setFeedback({ ok: false, msg: "Enter a valid numeric answer to verify this desk gate." });
      return;
    }

    if (Math.abs(cleaned - gateExam.expectedValue) <= gateExam.tolerance) {
      const nextIds = Array.from(new Set([...passedIds, courseId]));
      setPassedIds(nextIds);
      writeLearnGateState({ passedCourseIds: nextIds });
      setFeedback({
        ok: true,
        msg: `Gate Passed. ${gateExam.solutionNote} Your Operational License has been updated.`,
      });
    } else {
      setFeedback({
        ok: false,
        msg: "Incorrect calculation. Check the scenario inputs and try again (no cash or XP shortcuts).",
      });
    }
  };

  return (
    <section
      id="gate-exam"
      className="scroll-mt-20 rounded-xl border border-cyan-500/40 bg-[#0B0E15] p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-300">
            Applied Desk Gate Exam (Zero A/B/C Trivia · Zero Cash Shortcuts)
          </h3>
        </div>
        {mounted && isPassed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-950/50 px-3 py-1 text-xs font-mono text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> GATE CLEARED
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-950/40 px-3 py-1 text-xs font-mono text-amber-300">
            COMPETENCE REQUIRED
          </span>
        )}
      </div>

      {mounted && !isPrerequisiteMet && prerequisiteCourseId !== null ? (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/20 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-rose-300 font-semibold">
            <Lock className="h-4 w-4" />
            <span>Sequential Certification Gate Locked</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            This course cannot be bypassed with capital or cash. You must first clear the prerequisite gate:{" "}
            <strong className="text-white">{prerequisiteCourseTitle}</strong>.
          </p>
          <Link
            href={`/learn/${prerequisiteCourseId}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/50 px-3.5 py-2 text-xs font-mono text-rose-200 hover:bg-rose-900/50 transition-colors"
          >
            Complete Prerequisite Course #{prerequisiteCourseId} →
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-2 text-sm text-slate-200 leading-relaxed">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
              {gateExam.title}
            </p>
            <p>{gateExam.scenario}</p>
            <p className="font-semibold text-white">{gateExam.prompt}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <label className="flex-1 space-y-1 text-xs font-mono">
              <span className="block text-[10px] uppercase text-slate-400">
                Your Computed Answer {gateExam.unitPrefix ? `(${gateExam.unitPrefix})` : ""}{" "}
                {gateExam.unitSuffix ? `(${gateExam.unitSuffix})` : ""}
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Enter exact numeric value..."
                className="min-h-[44px] w-full rounded-lg border border-slate-700 bg-[#070A10] px-3.5 py-2 text-sm font-mono text-white focus:border-cyan-400 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-cyan-600 hover:bg-cyan-500 px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors"
            >
              Verify &amp; Clear Gate
            </button>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="min-h-[44px] rounded-lg border border-slate-700 bg-slate-900 hover:border-slate-500 px-4 py-2 text-xs font-mono text-slate-300 transition-colors"
            >
              {showHint ? "Hide Hint" : "Show Hint"}
            </button>
          </form>

          {showHint && (
            <p className="rounded-lg border border-slate-800 bg-[#070A10] p-3 text-xs text-slate-300">
              <strong className="text-cyan-300">Desk Hint:</strong> {gateExam.hint}
            </p>
          )}

          {feedback && (
            <div
              className={`rounded-lg border p-3.5 text-xs ${
                feedback.ok
                  ? "border-emerald-500/40 bg-emerald-950/25 text-emerald-200"
                  : "border-rose-500/40 bg-rose-950/25 text-rose-200"
              }`}
            >
              {feedback.msg}
            </div>
          )}

          {/* Operational License Shift Preview */}
          <div className="grid gap-3 sm:grid-cols-2 border-t border-slate-800 pt-4 text-xs">
            <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/10 p-3 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
                Platform Abilities Gained on Pass
              </span>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {gainedAbilities.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-amber-500/25 bg-amber-950/10 p-3 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-1">
                <ShieldAlert className="h-3 w-3" /> Retail Protections Shed on Pass
              </span>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {shedProtections.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
