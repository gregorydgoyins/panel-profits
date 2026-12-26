"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { readLearnGateState } from "./ClassGateExam";
import { classifyTrackTier, type TrackTier } from "@/lib/learn/syllabus-engine";

interface CourseItem {
  id: number;
  certId: number;
  name: string;
  level: number;
}

interface CertItem {
  id: number;
  name: string;
  authority: string;
  region: string;
  track: string;
  difficultyLevel: number;
}

interface OperationalLicensePanelProps {
  certifications: CertItem[];
  courses: CourseItem[];
}

export function OperationalLicensePanel({
  certifications,
  courses,
}: OperationalLicensePanelProps) {
  const [passedIds, setPassedIds] = useState<number[]>([]);
  const [tierFilter, setTierFilter] = useState<"ALL" | TrackTier>("ALL");

  useEffect(() => {
    setPassedIds(readLearnGateState().passedCourseIds);
    const onUpdate = () => setPassedIds(readLearnGateState().passedCourseIds);
    window.addEventListener("pp-learn-gate-updated", onUpdate);
    return () => window.removeEventListener("pp-learn-gate-updated", onUpdate);
  }, []);

  const passedSet = new Set(passedIds);

  // Group courses by parent cert_id
  const coursesByCert = new Map<number, CourseItem[]>();
  for (const c of courses) {
    const arr = coursesByCert.get(c.certId) || [];
    arr.push(c);
    coursesByCert.set(c.certId, arr);
  }

  const qualifiedCerts = certifications.filter((cert) => {
    const list = coursesByCert.get(cert.id) || [];
    return list.length > 0 && list.every((c) => passedSet.has(c.id));
  });

  const unlockedCapabilities: string[] = [];
  const shedProtections: string[] = [];

  if (passedIds.length >= 1) {
    unlockedCapabilities.push("Verified Sales Ledger & Grade-Matched FMV Inspection");
    shedProtections.push("Simplified Single-Price Retail Summary Views");
  }
  if (passedIds.length >= 3) {
    unlockedCapabilities.push("115-Slot CGC Census Decomposition & Edition Mispricing Routing");
    shedProtections.push("Beginner Small-Lot Priority Fills & Fee Buffers");
  }
  if (qualifiedCerts.length >= 1) {
    unlockedCapabilities.push("Full Clearinghouse Derivatives, Options Carry & 25-Firm Surveillance");
    shedProtections.push("Retail Order-Size Caps & Training-Wheel Drawdown Buffers");
  }

  return (
    <div className="space-y-8">
      {/* Live Operational License & Transcript */}
      <section className="rounded-xl border border-cyan-500/40 bg-[#080C14] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-300">
              <ShieldCheck className="h-4 w-4" />
              <span>Operational License &amp; Institutional Transcript</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Competence-Gated Clearinghouse Standing
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Zero cash shortcuts, zero XP bars. Passing real classes expands your institutional execution privileges while shedding beginner retail protections.
            </p>
          </div>
          <div className="flex gap-4 font-mono tabular-nums text-xs">
            <div className="rounded-lg border border-slate-800 bg-[#0B101C] px-4 py-2 text-center">
              <span className="block text-[10px] uppercase text-slate-500">Classes Passed</span>
              <strong className="text-lg text-emerald-300">
                {passedIds.length} / {courses.length}
              </strong>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B101C] px-4 py-2 text-center">
              <span className="block text-[10px] uppercase text-slate-500">Certifications</span>
              <strong className="text-lg text-cyan-300">
                {qualifiedCerts.length} / {certifications.length}
              </strong>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/10 p-4 space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
              Active Institutional Privileges Gained
            </span>
            {unlockedCapabilities.length > 0 ? (
              <ul className="list-disc list-inside space-y-1 text-slate-200">
                {unlockedCapabilities.map((cap) => (
                  <li key={cap}>{cap}</li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400">
                Clear any Level 1 Applied Desk Gate below to unlock your first institutional privilege.
              </p>
            )}
          </div>
          <div className="rounded-lg border border-amber-500/25 bg-amber-950/10 p-4 space-y-1.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-1">
              <ShieldAlert className="h-3.5 w-3.5" /> Beginner Retail Protections Shed
            </span>
            {shedProtections.length > 0 ? (
              <ul className="list-disc list-inside space-y-1 text-slate-200">
                {shedProtections.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400">
                Retail small-lot priority fills and beginner fee buffers remain active until you clear your first gate.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 50 Parent Certifications & 179 Sequentially Gated Classes */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white">
              50 Parent Certifications ({courses.length} Sequentially Gated Classes)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Choose a fast Terminal License (2-step compact gate), a Practical Track (3–4 classes), or a Deep Fellowship Sequence (5 classes).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
            {(
              [
                ["ALL", `All ${certifications.length}`],
                ["TERMINAL_LICENSE", "Terminal Licenses"],
                ["PRACTITIONER_TRACK", "Short/Medium Tracks"],
                ["FELLOWSHIP_SEQUENCE", "Deep Fellowships"],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setTierFilter(val)}
                className={`min-h-[40px] rounded-lg border px-3 py-1.5 transition-colors ${
                  tierFilter === val
                    ? "border-cyan-500/60 bg-cyan-950/50 text-cyan-200 font-bold"
                    : "border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {certifications
            .filter((cert) => {
              if (tierFilter === "ALL") return true;
              const len = (coursesByCert.get(cert.id) || []).length;
              return classifyTrackTier(len) === tierFilter;
            })
            .map((cert) => {
            const trackCourses = (coursesByCert.get(cert.id) || []).sort(
              (a, b) => a.level - b.level || a.id - b.id
            );
            const passedCount = trackCourses.filter((c) => passedSet.has(c.id)).length;
            const isQualified = trackCourses.length > 0 && passedCount === trackCourses.length;
            const tier = classifyTrackTier(trackCourses.length);
            const tierBadge =
              tier === "TERMINAL_LICENSE"
                ? `TERMINAL CREDENTIAL · ${trackCourses.length} CLASSES`
                : tier === "FELLOWSHIP_SEQUENCE"
                ? `FELLOWSHIP SEQUENCE · ${trackCourses.length} CLASSES`
                : `PRACTITIONER TRACK · ${trackCourses.length} CLASSES`;
            const tierBadgeClass =
              tier === "TERMINAL_LICENSE"
                ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                : tier === "FELLOWSHIP_SEQUENCE"
                ? "border-purple-500/40 bg-purple-950/30 text-purple-300"
                : "border-cyan-500/40 bg-cyan-950/30 text-cyan-300";

            return (
              <div
                key={cert.id}
                className="min-w-0 overflow-hidden rounded-xl border border-slate-800 bg-[#0B0F17] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 border-b border-slate-800/80 pb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] font-mono uppercase">
                      <span className={`rounded border px-1.5 py-0.5 font-bold ${tierBadgeClass}`}>
                        {tierBadge}
                      </span>
                      <span className="text-cyan-300">{cert.authority}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-slate-400">{cert.region}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-white flex items-center gap-2 min-w-0">
                      <Award className="h-4 w-4 text-amber-300 shrink-0" />
                      <span className="break-words">{cert.name}</span>
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-mono font-bold ${
                      isQualified
                        ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-300"
                        : "bg-slate-900 border border-slate-700 text-slate-300"
                    }`}
                  >
                    {passedCount}/{trackCourses.length} CLEARED
                  </span>
                </div>

                <div className="space-y-1.5">
                  {trackCourses.map((c, idx) => {
                    const cPassed = passedSet.has(c.id);
                    const prevCourse = idx > 0 ? trackCourses[idx - 1] : null;
                    const unlocked = !prevCourse || passedSet.has(prevCourse.id);

                    return (
                      <Link
                        key={c.id}
                        href={`/learn/${c.id}`}
                        className={`flex min-h-[44px] w-full min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                          cPassed
                            ? "border-emerald-500/40 bg-emerald-950/15 text-emerald-200"
                            : unlocked
                            ? "border-slate-800 bg-[#080B12] text-slate-200 hover:border-cyan-500/50"
                            : "border-slate-800/60 bg-[#07090E] text-slate-500 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {cPassed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                          ) : unlocked ? (
                            <span className="h-2 w-2 rounded-full bg-cyan-400 shrink-0 ml-1 mr-0.5" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                          )}
                          <span className="truncate font-medium">{c.name}</span>
                        </div>
                        <span className="shrink-0 text-[10px] font-mono">
                          {cPassed ? "PASSED" : unlocked ? `L${c.level} OPEN` : "GATED"}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
