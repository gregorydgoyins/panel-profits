const CACHE_NAME = "cbse-app-shell-v1";
const STATIC_ASSETS = [
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
  "/brand/panel-profits-mark.svg",
];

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
            .filter((key) => key !== CACHE_NAME)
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

  // Network-first for HTML navigations with clean offline fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Offline | ComicBookStockExchange.com</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#07080B;color:#f1f5f9;font-family:system-ui,-apple-system,sans-serif;padding:24px;text-align:center}.card{max-width:360px;border:1px solid #1e293b;background:#0b101b;border-radius:16px;padding:28px}h1{font-size:18px;margin:0 0 8px}p{font-size:14px;color:#94a3b8;line-height:1.5;margin:0 0 20px}button{background:#06b6d4;color:#041017;border:0;border-radius:10px;padding:12px 20px;font-weight:700;font-size:14px;cursor:pointer;width:100%}</style></head><body><div class="card"><h1>You're offline</h1><p>ComicBookStockExchange.com needs a live connection to load real-time census and market data.</p><button onclick="location.reload()">Try Again</button></div></body></html>`,
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            }
          )
      )
    );
  }
});
