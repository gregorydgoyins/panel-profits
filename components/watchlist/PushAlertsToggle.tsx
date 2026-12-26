"use client";

import * as React from "react";
import { Bell, BellOff, BellRing, Loader2 } from "lucide-react";

interface PushStatusResponse {
  configured: boolean;
  vapidPublicKey: string | null;
  subscribed: boolean;
  count: number;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function isIosNonStandalone(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const standalone =
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  return isIos && !standalone;
}

export function PushAlertsToggle() {
  const [status, setStatus] = React.useState<PushStatusResponse | null>(null);
  const [supported, setSupported] = React.useState<boolean>(true);
  const [iosNeedsInstall, setIosNeedsInstall] = React.useState<boolean>(false);
  const [busy, setBusy] = React.useState<boolean>(false);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    const hasPush =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;
    setSupported(hasPush);
    setIosNeedsInstall(isIosNonStandalone());

    async function load() {
      try {
        const resp = await fetch("/api/push/subscribe", { cache: "no-store" });
        if (!resp.ok) return;
        const data = (await resp.json()) as PushStatusResponse;
        if (active) setStatus(data);
      } catch {
        // Offline or transient error
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleEnable() {
    setMessage(null);
    if (!supported) {
      setMessage("Web Push is not supported in this browser.");
      return;
    }
    if (!status?.configured || !status.vapidPublicKey) {
      setMessage(
        "Push alerts are wired up and awaiting VAPID keys on the server. Set NEXT_PUBLIC_VAPID_PUBLIC_KEY to activate lock-screen delivery."
      );
      return;
    }

    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setMessage("Notification permission was not granted.");
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const existing = await registration.pushManager.getSubscription();
      const subscription =
        existing ||
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(status.vapidPublicKey),
        }));

      const serialized = subscription.toJSON();
      const resp = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: serialized.endpoint,
          keys: serialized.keys,
        }),
      });

      if (!resp.ok) {
        const err = (await resp.json().catch(() => ({}))) as { error?: string };
        setMessage(err.error || "Could not save push subscription.");
        return;
      }

      setStatus((prev) =>
        prev ? { ...prev, subscribed: true, count: Math.max(1, prev.count) } : prev
      );
      setMessage("Push alerts enabled on this device.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to enable push notifications.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDisable() {
    setMessage(null);
    setBusy(true);
    try {
      let endpoint: string | undefined;
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) {
          endpoint = sub.endpoint;
          await sub.unsubscribe().catch(() => {});
        }
      }

      await fetch("/api/push/subscribe", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(endpoint ? { endpoint } : {}),
      });

      setStatus((prev) => (prev ? { ...prev, subscribed: false, count: 0 } : prev));
      setMessage("Push alerts disabled on this device.");
    } catch {
      setMessage("Could not disable push notifications right now.");
    } finally {
      setBusy(false);
    }
  }

  const isSubscribed = Boolean(status?.subscribed);

  return (
    <div className="mb-4 rounded-xl border border-slate-800 bg-[#0A0F1A] px-3.5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          {isSubscribed ? (
            <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          ) : (
            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-100">
              Instant Lock-Screen Price Alerts
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {iosNeedsInstall
                ? "On iPhone/iPad, tap Share → Add to Home Screen first to receive lock-screen PWA push alerts."
                : !supported
                  ? "This browser does not support Web Push notifications."
                  : isSubscribed
                    ? `Active on ${status?.count || 1} device${(status?.count || 1) > 1 ? "s" : ""} for triggered watchlist buy signals.`
                    : status && !status.configured
                      ? "Ready for VAPID push keys (NEXT_PUBLIC_VAPID_PUBLIC_KEY). Email/webhook alerts remain active."
                      : "Get notified on mobile or desktop when a watched comic drops to your target buy price."}
            </p>
          </div>
        </div>

        {supported && !iosNeedsInstall && (
          <button
            type="button"
            disabled={busy}
            onClick={isSubscribed ? handleDisable : handleEnable}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
              isSubscribed
                ? "border-slate-700 bg-slate-900 text-slate-200 hover:border-rose-500/50 hover:text-rose-200"
                : "border-cyan-500/60 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-900/50"
            }`}
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isSubscribed ? (
              <BellOff className="h-3.5 w-3.5" />
            ) : (
              <Bell className="h-3.5 w-3.5" />
            )}
            {isSubscribed ? "Mute Push Alerts" : "Enable Push Alerts"}
          </button>
        )}
      </div>

      {message && (
        <p className="mt-2 text-[11px] text-cyan-300" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
