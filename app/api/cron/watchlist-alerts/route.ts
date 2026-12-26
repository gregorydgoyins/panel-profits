import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron-auth";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { isWebPushConfigured, sendWebPushNotifications } from "@/lib/push/web-push";

export const dynamic = "force-dynamic";

interface TriggeredAlertRow {
  watchlist_id?: string;
  id?: string;
  user_id?: string;
  user_email?: string | null;
  issue_id: string;
  series: string;
  issue_number: string;
  publication_year: number;
  target_grade: string;
  target_max_price_usd: number;
  live_market_price_usd: number;
}

function buildAlertEmailHtml(alert: TriggeredAlertRow): string {
  const issueLabel = `${alert.series} #${alert.issue_number} (${alert.publication_year})`;
  const detailUrl = `https://comicbookstockexchange.com/comics/${alert.issue_id}`;
  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#07080B; color:#F1F5F9; padding:24px; border-radius:12px; border:1px solid #1E293B;">
      <p style="font-size:11px; text-transform:uppercase; letter-spacing:0.12em; color:#22D3EE; margin:0 0 8px;">
        ComicBookStockExchange.com • Buy Signal Triggered
      </p>
      <h2 style="margin:0 0 12px; color:#FFFFFF;">${issueLabel}</h2>
      <p style="font-size:14px; color:#CBD5E1; margin:0 0 16px;">
        Target Grade: <strong>${alert.target_grade}</strong><br/>
        Your Max Target Price: <strong>$${Number(alert.target_max_price_usd).toFixed(2)}</strong><br/>
        Live Market Price: <strong style="color:#34D399;">$${Number(alert.live_market_price_usd).toFixed(2)}</strong>
      </p>
      <a href="${detailUrl}" style="display:inline-block; background:#10B981; color:#07080B; font-weight:700; text-decoration:none; padding:10px 16px; border-radius:8px; font-size:13px;">
        Inspect Supply Tear Sheet &rarr;
      </a>
    </div>
  `.trim();
}

async function dispatchAlert(
  alert: TriggeredAlertRow,
  recipientEmail: string | null
): Promise<{ channel: "resend" | "webhook" | "log"; ok: boolean; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  const webhookUrl = process.env.WATCHLIST_ALERT_WEBHOOK_URL;
  const fromAddress =
    process.env.RESEND_FROM_EMAIL || "alerts@comicbookstockexchange.com";

  if (resendKey && recipientEmail) {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipientEmail],
        subject: `Buy Signal: ${alert.series} #${alert.issue_number} (${alert.target_grade}) at $${Number(alert.live_market_price_usd).toFixed(2)}`,
        html: buildAlertEmailHtml(alert),
      }),
    });
    if (!resp.ok) {
      return { channel: "resend", ok: false, error: `Resend HTTP ${resp.status}` };
    }
    return { channel: "resend", ok: true };
  }

  if (webhookUrl) {
    const resp = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "watchlist_buy_signal",
        ...alert,
        recipient_email: recipientEmail,
        triggered_at_utc: new Date().toISOString(),
      }),
    });
    if (!resp.ok) {
      return { channel: "webhook", ok: false, error: `Webhook HTTP ${resp.status}` };
    }
    return { channel: "webhook", ok: true };
  }

  console.info(
    `[watchlist-alerts] Buy signal (dry-run log): issue=${alert.issue_id} (${alert.series} #${alert.issue_number}) grade=${alert.target_grade} live=$${alert.live_market_price_usd} <= target=$${alert.target_max_price_usd}`
  );
  return { channel: "log", ok: true };
}

async function handleCron(request: Request) {
  if (!isCronAuthorized(request.headers)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminServerClient();
  const { data: alerts, error: rpcErr } = await supabase.rpc(
    "get_triggered_watchlist_alerts"
  );

  if (rpcErr) {
    return NextResponse.json(
      { error: "Failed to query get_triggered_watchlist_alerts", detail: rpcErr.message },
      { status: 500 }
    );
  }

  const triggered = (alerts as TriggeredAlertRow[]) || [];
  let dispatched = 0;
  let failed = 0;
  let pushSubscriberHits = 0;
  let pushDispatched = 0;
  let pushPruned = 0;
  const webPushReady = isWebPushConfigured();
  const pushWebhookUrl = process.env.PUSH_DISPATCH_WEBHOOK_URL?.trim() || null;

  for (const alert of triggered) {
    const rowId = alert.watchlist_id || alert.id;
    let recipientEmail = alert.user_email ?? null;

    if (!recipientEmail && alert.user_id && process.env.RESEND_API_KEY) {
      const { data: userRes } = await supabase.auth.admin.getUserById(alert.user_id);
      recipientEmail = userRes?.user?.email ?? null;
    }

    const res = await dispatchAlert(alert, recipientEmail);
    if (!res.ok) {
      failed += 1;
      console.error(`[watchlist-alerts] Dispatch failed for ${rowId}:`, res.error);
      continue;
    }

    if (alert.user_id) {
      const { data: pushSubs } = await supabase
        .from("push_subscriptions")
        .select("endpoint, p256dh, auth")
        .eq("user_id", alert.user_id);

      if (pushSubs && pushSubs.length > 0) {
        pushSubscriberHits += pushSubs.length;
        const notificationPayload = {
          title: `Buy Signal: ${alert.series} #${alert.issue_number}`,
          body: `${alert.target_grade} live at $${Number(alert.live_market_price_usd).toFixed(2)} (target $${Number(alert.target_max_price_usd).toFixed(2)})`,
          url: `/comics/${alert.issue_id}`,
          icon: "/icons/icon-192.png",
          tag: `cbse-watchlist-${alert.issue_id}`,
        };

        if (webPushReady) {
          const delivery = await sendWebPushNotifications(pushSubs, notificationPayload);
          pushDispatched += delivery.sent;
          if (delivery.expiredEndpoints.length > 0) {
            await supabase
              .from("push_subscriptions")
              .delete()
              .eq("user_id", alert.user_id)
              .in("endpoint", delivery.expiredEndpoints);
            pushPruned += delivery.expiredEndpoints.length;
          }
        } else if (pushWebhookUrl) {
          try {
            const pushResp = await fetch(pushWebhookUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                event: "watchlist_push_signal",
                notification: notificationPayload,
                subscriptions: pushSubs.map((sub) => ({
                  endpoint: sub.endpoint,
                  keys: { p256dh: sub.p256dh, auth: sub.auth },
                })),
                triggered_at_utc: new Date().toISOString(),
              }),
            });
            if (pushResp.ok) {
              pushDispatched += pushSubs.length;
            }
          } catch (pushErr) {
            console.error(`[watchlist-alerts] Push webhook failed for ${rowId}:`, pushErr);
          }
        }
      }
    }

    if (rowId) {
      const { error: updErr } = await supabase
        .from("user_issue_watchlists")
        .update({
          last_alerted_at_utc: new Date().toISOString(),
          last_alerted_price_usd: alert.live_market_price_usd,
        })
        .eq("id", rowId);

      if (updErr) {
        failed += 1;
        console.error(`[watchlist-alerts] Cooldown update failed for ${rowId}:`, updErr.message);
        continue;
      }
    }
    dispatched += 1;
  }

  return NextResponse.json({
    ok: true,
    triggered_count: triggered.length,
    dispatched_count: dispatched,
    failed_count: failed,
    push_subscriber_hits: pushSubscriberHits,
    push_dispatched_count: pushDispatched,
    push_pruned_count: pushPruned,
    executed_at_utc: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
