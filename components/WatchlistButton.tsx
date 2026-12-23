"use client";

import React, { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";
import { Bell, Check, X } from "lucide-react";

export interface WatchlistButtonProps {
  issueId: string;
  defaultRawPrice?: number | null;
  default98Price?: number | null;
}

export function WatchlistButton({
  issueId,
  defaultRawPrice,
  default98Price,
}: WatchlistButtonProps) {
  const [open, setOpen] = useState(false);
  const [targetGrade, setTargetGrade] = useState<"RAW" | "9.8">("RAW");
  const [targetPrice, setTargetPrice] = useState<string>(
    defaultRawPrice ? String(Math.round(defaultRawPrice)) : "25"
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleGradeChange(grade: "RAW" | "9.8") {
    setTargetGrade(grade);
    if (grade === "9.8" && default98Price) {
      setTargetPrice(String(Math.round(default98Price)));
    } else if (grade === "RAW" && defaultRawPrice) {
      setTargetPrice(String(Math.round(defaultRawPrice)));
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setAuthRequired(false);

    const priceNum = Number(targetPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError("Enter a valid target price > $0.");
      return;
    }

    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setSaving(false);
      setAuthRequired(true);
      return;
    }

    const { error: insertErr } = await supabase
      .from("user_issue_watchlists")
      .insert({
        user_id: user.id,
        issue_id: issueId,
        target_grade: targetGrade,
        target_max_price_usd: priceNum,
        alert_enabled: true,
      });

    setSaving(false);
    if (insertErr) {
      setError(insertErr.message);
      return;
    }

    setSaved(true);
    setTimeout(() => {
      setOpen(false);
      setSaved(false);
    }, 1200);
  }

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-950/40 px-2.5 py-1 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/50 transition-colors"
      >
        <Bell className="h-3.5 w-3.5" />
        <span>Track Target Price</span>
      </button>

      {open ? (
        <div className="absolute right-0 top-9 z-30 w-72 rounded-xl border border-slate-700 bg-[#0D1017] p-4 shadow-2xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Target Buy Alert
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {(["RAW", "9.8"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleGradeChange(g)}
                  className={`rounded-md border py-1.5 text-xs font-semibold ${
                    targetGrade === g
                      ? "border-cyan-500 bg-cyan-950/50 text-cyan-200"
                      : "border-slate-700 text-slate-400"
                  }`}
                >
                  {g === "RAW" ? "Raw" : "CGC 9.8"}
                </button>
              ))}
            </div>

            <label className="block space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                Max Buy Price (USD)
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-[#07080B] px-2.5 py-1.5 text-sm font-mono text-white focus:border-cyan-500 focus:outline-none"
              />
            </label>

            {authRequired ? (
              <div className="rounded-md border border-amber-500/40 bg-amber-950/30 p-2 text-xs text-amber-200">
                Please{" "}
                <Link href="/sign-in" className="underline font-semibold text-white">
                  sign in
                </Link>{" "}
                to save target buy alerts.
              </div>
            ) : null}

            {error ? <p className="text-xs text-rose-400">{error}</p> : null}

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 py-1.5 text-xs font-bold uppercase tracking-wider text-white disabled:opacity-50"
            >
              {saved ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Saved</span>
                </>
              ) : saving ? (
                <span>Saving...</span>
              ) : (
                <span>Save Buy Alert</span>
              )}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
