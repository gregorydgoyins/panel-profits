import { Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { toggleBetaInviteStatus } from "./actions";
import {
  BetaFeedbackDashboardClient,
  type BetaFeedbackRow,
  type CommerceOrderRow,
  type PodcastSubscriberRow,
} from "@/components/admin/BetaFeedbackDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Beta, Orders & Podcast | Panel Profits Admin",
  description:
    "Admin dashboard for beta testers, feedback reports, Stripe book orders, donations, and podcast subscribers.",
};

export default async function AdminBetaFeedbackPage() {
  await requireAdmin("/admin/beta-feedback");

  const supabase = createAdminServerClient();

  const [betaRes, ordersRes, podcastRes] = await Promise.all([
    supabase
      .from("beta_testers_feedback")
      .select(
        "id, email, collector_profile, experience_level, feedback_category, feedback_message, page_tested, invite_status, created_at_utc"
      )
      .order("created_at_utc", { ascending: false })
      .limit(200),
    supabase
      .from("commerce_orders_donations")
      .select(
        "id, order_type, customer_email, amount_usd, included_pro_trial_days, status, created_at_utc"
      )
      .order("created_at_utc", { ascending: false })
      .limit(200),
    supabase
      .from("podcast_subscribers")
      .select("id, email, preferred_era_focus, active, subscribed_at_utc")
      .order("subscribed_at_utc", { ascending: false })
      .limit(200),
  ]);

  const betaRows = (betaRes.data || []) as BetaFeedbackRow[];
  const orderRows = (ordersRes.data || []) as CommerceOrderRow[];
  const podcastRows = (podcastRes.data || []) as PodcastSubscriberRow[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <div className="flex items-center space-x-2">
          <Users className="h-6 w-6 text-cyan-400" />
          <h1 className="text-2xl font-light tracking-wide text-slate-100">
            Community Activity: Beta, Orders &amp; Podcast
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Live operational ledger across{" "}
          <code className="text-slate-300">beta_testers_feedback</code>,{" "}
          <code className="text-slate-300">commerce_orders_donations</code>, and{" "}
          <code className="text-slate-300">podcast_subscribers</code>.
        </p>
      </div>

      <BetaFeedbackDashboardClient
        betaRows={betaRows}
        orderRows={orderRows}
        podcastRows={podcastRows}
        toggleInviteAction={toggleBetaInviteStatus}
      />
    </div>
  );
}
