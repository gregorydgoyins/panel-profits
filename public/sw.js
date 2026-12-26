const CACHE_NAME = "cbse-app-shell-v2";
const VAULT_PAGE_CACHE = "cbse-vault-pages-v2";
const ACTIVE_CACHES = new Set([CACHE_NAME, VAULT_PAGE_CACHE]);
const STATIC_ASSETS = [
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/brand/panel-profits-mark.svg",
];

function isOfflineVaultRoute(pathname) {
  return (
    pathname === "/collection" ||
    pathname.startsWith("/collection/") ||
    pathname === "/watchlist" ||
    pathname.startsWith("/watchlist/") ||
    pathname === "/bin-radar" ||
    pathname.startsWith("/bin-radar/")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API, auth, or Next.js data requests
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/auth/") ||
    url.pathname.startsWith("/_next/data/")
  ) {
    return;
  }

  // Cache-first for versioned icons and brand assets
  if (
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/brand/panel-profits-mark.svg" ||
    url.pathname === "/manifest.webmanifest"
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
    return;
  }

  // Network-first for HTML navigations with offline vault page cache + clean offline fallback
  if (request.mode === "navigate") {
    const cacheVaultPage = isOfflineVaultRoute(url.pathname);
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (cacheVaultPage && response.ok) {
            const copy = response.clone();
            caches.open(VAULT_PAGE_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          if (cacheVaultPage) {
            const vaultCache = await caches.open(VAULT_PAGE_CACHE);
            const cachedPage = (await vaultCache.match(request)) || (await vaultCache.match(url.pathname));
            if (cachedPage) return cachedPage;
          }
          return new Response(
            `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Offline | ComicBookStockExchange.com</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#07080B;color:#f1f5f9;font-family:system-ui,-apple-system,sans-serif;padding:24px;text-align:center}.card{max-width:360px;border:1px solid #1e293b;background:#0b101b;border-radius:16px;padding:28px}h1{font-size:18px;margin:0 0 8px}p{font-size:14px;color:#94a3b8;line-height:1.5;margin:0 0 20px}button,a.btn{display:block;box-sizing:border-box;background:#06b6d4;color:#041017;border:0;border-radius:10px;padding:12px 20px;font-weight:700;font-size:14px;cursor:pointer;width:100%;text-decoration:none}a.sec{margin-top:10px;background:#0f172a;color:#cbd5e1;border:1px solid #334155}</style></head><body><div class="card"><h1>You're offline</h1><p>ComicBookStockExchange.com needs a live connection to load real-time census and market data. Cached show-floor snapshots remain available on your Vault and Watchlist pages.</p><button onclick="location.reload()">Try Again</button><a class="btn sec" href="/collection">Open Cached Portfolio</a><a class="btn sec" href="/watchlist">Open Cached Watchlist</a></div></body></html>`,
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }
          );
        })
    );
  }
});

// Web Push notification handler for watchlist target-price buy signals
self.addEventListener("push", (event) => {
  let payload = {
    title: "ComicBookStockExchange Alert",
    body: "A watchlist target price signal has triggered.",
    url: "/watchlist",
    icon: "/icons/icon-192.png",
    tag: "cbse-watchlist-alert",
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === "object") {
        payload = {
          title: typeof parsed.title === "string" && parsed.title ? parsed.title : payload.title,
          body: typeof parsed.body === "string" && parsed.body ? parsed.body : payload.body,
          url: typeof parsed.url === "string" && parsed.url ? parsed.url : payload.url,
          icon: typeof parsed.icon === "string" && parsed.icon ? parsed.icon : payload.icon,
          tag: typeof parsed.tag === "string" && parsed.tag ? parsed.tag : payload.tag,
        };
      }
    } catch {
      const text = event.data.text();
      if (text) payload.body = text;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: payload.icon,
      badge: "/icons/icon-192.png",
      tag: payload.tag,
      renotify: true,
      data: { url: payload.url },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification && event.notification.data && event.notification.data.url) ||
    "/watchlist";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client && client.url.includes(self.location.origin)) {
          if ("navigate" in client && typeof client.navigate === "function") {
            return client.navigate(targetUrl).then((navigated) => (navigated || client).focus());
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
