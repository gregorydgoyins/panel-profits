import webpush from "web-push";

export interface StoredPushSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface WebPushNotificationPayload {
  title: string;
  body: string;
  url: string;
  icon?: string;
  tag?: string;
}

export interface WebPushDeliveryResult {
  configured: boolean;
  sent: number;
  failed: number;
  expiredEndpoints: string[];
}

export function isWebPushConfigured(): boolean {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const priv = process.env.VAPID_PRIVATE_KEY?.trim();
  return Boolean(pub && priv);
}

export async function sendWebPushNotifications(
  subscriptions: StoredPushSubscription[],
  payload: WebPushNotificationPayload
): Promise<WebPushDeliveryResult> {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:alerts@comicbookstockexchange.com";

  if (!publicKey || !privateKey || subscriptions.length === 0) {
    return {
      configured: Boolean(publicKey && privateKey),
      sent: 0,
      failed: 0,
      expiredEndpoints: [],
    };
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);

  const serializedPayload = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url,
    icon: payload.icon || "/icons/icon-192.png",
    tag: payload.tag || "cbse-watchlist-alert",
  });

  let sent = 0;
  let failed = 0;
  const expiredEndpoints: string[] = [];

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth,
            },
          },
          serializedPayload,
          { TTL: 3600 }
        );
        sent += 1;
      } catch (err: unknown) {
        failed += 1;
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          expiredEndpoints.push(sub.endpoint);
        }
      }
    })
  );

  return {
    configured: true,
    sent,
    failed,
    expiredEndpoints,
  };
}
