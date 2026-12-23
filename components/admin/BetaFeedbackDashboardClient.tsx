"use client";

import React, { useState } from "react";
import { Users, Mail, DollarSign, CheckCircle2, Clock } from "lucide-react";

export interface BetaFeedbackRow {
  id: string;
  email: string | null;
  collector_profile: string | null;
  experience_level: string | null;
  feedback_category: string | null;
  feedback_message: string | null;
  page_tested: string | null;
  invite_status: string | null;
  created_at_utc: string | null;
}

export interface CommerceOrderRow {
  id: string;
  order_type: string | null;
  customer_email: string | null;
  amount_usd: number | null;
  included_pro_trial_days: number | null;
  status: string | null;
  created_at_utc: string | null;
}

export interface PodcastSubscriberRow {
  id: string;
  email: string | null;
  preferred_era_focus: string | null;
  active: boolean | null;
  subscribed_at_utc: string | null;
}

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function fmtUsd(amount: number | null): string {
  if (amount == null || Number.isNaN(Number(amount))) return "$0.00";
  return Number(amount).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export function BetaFeedbackDashboardClient({
  betaRows,
  orderRows,
  podcastRows,
  toggleInviteAction,
}: {
  betaRows: BetaFeedbackRow[];
  orderRows: CommerceOrderRow[];
  podcastRows: PodcastSubscriberRow[];
  toggleInviteAction: (formData: FormData) => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<"all" | "beta" | "orders" | "podcast">("all");

  const pendingInvitesCount = betaRows.filter(
    (b) => (b.invite_status || "PENDING").toUpperCase() === "PENDING"
  ).length;
  const activePodcastCount = podcastRows.filter(
    (p) => p.active !== false
  ).length;

  const completedOrders = orderRows.filter(
    (r) => (r.status || "").toUpperCase() === "COMPLETED"
  );
  const completedRevenue = completedOrders.reduce(
    (sum, r) => sum + (Number(r.amount_usd) || 0),
    0
  );

  const showBeta = activeTab === "all" || activeTab === "beta";
  const showOrders = activeTab === "all" || activeTab === "orders";
  const showPodcast = activeTab === "all" || activeTab === "podcast";

  return (
    <div className="space-y-8">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-cyan-500/30 bg-[#0b1220] p-5">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-cyan-300">
            <span>Beta Signups &amp; Feedback</span>
            <Users className="h-4 w-4" />
          </div>
          <div className="mt-2 text-3xl font-mono font-bold text-white">
            {betaRows.length}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {pendingInvitesCount} PENDING invites
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[#0b1220] p-5">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-emerald-300">
            <span>Podcast Subscribers</span>
            <Mail className="h-4 w-4" />
          </div>
          <div className="mt-2 text-3xl font-mono font-bold text-white">
            {activePodcastCount}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            active subscribers ({podcastRows.length} total)
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-[#0b1220] p-5">
          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-amber-300">
            <span>Completed Orders &amp; Donations</span>
            <DollarSign className="h-4 w-4" />
          </div>
          <div className="mt-2 text-3xl font-mono font-bold text-white">
            {fmtUsd(completedRevenue)}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {completedOrders.length} completed ({orderRows.length} total sessions)
          </div>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {[
          { key: "all", label: "All Tables (Stacked)" },
          { key: "beta", label: `Beta Testers & Feedback (${betaRows.length})` },
          { key: "orders", label: `Book Orders & Donations (${orderRows.length})` },
          { key: "podcast", label: `Podcast Subscribers (${podcastRows.length})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-mono transition-colors cursor-pointer ${
              activeTab === tab.key
                ? "bg-cyan-500 text-slate-950 font-bold"
                : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table 1: Beta Testers & Feedback */}
      {showBeta && (
        <section className="rounded-xl border border-white/10 bg-[#0b1220] overflow-hidden">
          <div className="border-b border-white/10 px-5 py-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Beta Testers &amp; Feedback
            </h2>
            <span className="text-xs font-mono text-slate-400">
              public.beta_testers_feedback
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 text-slate-400 font-mono uppercase">
                <tr>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Profile / Level</th>
                  <th className="px-4 py-3">Page Tested</th>
                  <th className="px-4 py-3">Category &amp; Message</th>
                  <th className="px-4 py-3">Invite Status</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {betaRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                      No beta signups or feedback rows yet.
                    </td>
                  </tr>
                ) : (
                  betaRows.map((row) => {
                    const status = (row.invite_status || "PENDING").toUpperCase();
                    const isApproved = status === "APPROVED";
                    return (
                      <tr key={row.id} className="hover:bg-white/5 align-top">
                        <td className="px-4 py-3 font-mono text-slate-200 whitespace-nowrap">
                          {row.email || "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-300">
                          <div>{row.collector_profile || "—"}</div>
                          <div className="text-[11px] text-slate-400">
                            {row.experience_level || ""}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-cyan-300">
                          {row.page_tested || "—"}
                        </td>
                        <td className="px-4 py-3 text-slate-200 max-w-md">
                          {row.feedback_category && (
                            <span className="inline-block rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-amber-300 mr-2">
                              {row.feedback_category}
                            </span>
                          )}
                          <span className="text-slate-300">
                            {row.feedback_message || "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <form action={toggleInviteAction}>
                            <input type="hidden" name="id" value={row.id} />
                            <input
                              type="hidden"
                              name="currentStatus"
                              value={status}
                            />
                            <button
                              type="submit"
                              title="Click to toggle PENDING / APPROVED"
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                                isApproved
                                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                                  : "bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25"
                              }`}
                            >
                              {isApproved ? (
                                <CheckCircle2 className="h-3 w-3" />
                              ) : (
                                <Clock className="h-3 w-3" />
                              )}
                              <span>{status}</span>
                            </button>
                          </form>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-400 whitespace-nowrap">
                          {fmtDate(row.created_at_utc)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Table 2: Book Orders & Donations */}
      {showOrders && (
        <section className="rounded-xl border border-white/10 bg-[#0b1220] overflow-hidden">
          <div className="border-b border-white/10 px-5 py-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Book Orders &amp; Donations
            </h2>
            <span className="text-xs font-mono text-slate-400">
              public.commerce_orders_donations
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 text-slate-400 font-mono uppercase">
                <tr>
                  <th className="px-4 py-3">Order Type</th>
                  <th className="px-4 py-3">Customer Email</th>
                  <th className="px-4 py-3">Amount USD</th>
                  <th className="px-4 py-3">Pro Trial Days</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {orderRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                      No Stripe book orders or donations recorded yet.
                    </td>
                  </tr>
                ) : (
                  orderRows.map((row) => {
                    const st = (row.status || "PENDING").toUpperCase();
                    return (
                      <tr key={row.id} className="hover:bg-white/5">
                        <td className="px-4 py-3 font-mono text-amber-300">
                          {row.order_type || "—"}
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-200">
                          {row.customer_email || "—"}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-white">
                          {fmtUsd(row.amount_usd)}
                        </td>
                        <td className="px-4 py-3 font-mono text-cyan-300">
                          {row.included_pro_trial_days || 0} days
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold ${
                              st === "COMPLETED"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                                : "bg-slate-700/40 text-slate-300 border border-white/15"
                            }`}
                          >
                            {st}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-400 whitespace-nowrap">
                          {fmtDate(row.created_at_utc)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Table 3: Podcast Subscribers */}
      {showPodcast && (
        <section className="rounded-xl border border-white/10 bg-[#0b1220] overflow-hidden">
          <div className="border-b border-white/10 px-5 py-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              Podcast Subscribers
            </h2>
            <span className="text-xs font-mono text-slate-400">
              public.podcast_subscribers
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black/40 text-slate-400 font-mono uppercase">
                <tr>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Preferred Era Focus</th>
                  <th className="px-4 py-3">Active</th>
                  <th className="px-4 py-3">Subscribed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {podcastRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                      No podcast subscribers yet.
                    </td>
                  </tr>
                ) : (
                  podcastRows.map((row) => (
                    <tr key={row.id} className="hover:bg-white/5">
                      <td className="px-4 py-3 font-mono text-slate-200">
                        {row.email || "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-300">
                        {row.preferred_era_focus || "—"}
                      </td>
                      <td className="px-4 py-3 font-mono">
                        {row.active !== false ? (
                          <span className="text-emerald-300">ACTIVE</span>
                        ) : (
                          <span className="text-slate-500">INACTIVE</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-400 whitespace-nowrap">
                        {fmtDate(row.subscribed_at_utc)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
