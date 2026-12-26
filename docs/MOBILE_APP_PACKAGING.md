# Mobile App Packaging & Web Push Setup

This guide covers (1) activating live Web Push notifications for Watchlist price alerts on Render and (2) wrapping `https://comicbookstockexchange.com` into native iOS App Store and Google Play binaries via Capacitor.

---

## 1. Activating Live Web Push Notifications

The PWA service worker ([`public/sw.js`](../public/sw.js)), subscription API ([`app/api/push/subscribe/route.ts`](../app/api/push/subscribe/route.ts)), Watchlist UI toggle ([`components/watchlist/PushAlertsToggle.tsx`](../components/watchlist/PushAlertsToggle.tsx)), and Supabase `public.push_subscriptions` table are already live.

### Step A — Generate VAPID Keys
Run once on any machine with Node.js:

```bash
npx web-push generate-vapid-keys
```

### Step B — Add Render Environment Variables
In the Render Dashboard for `comicbookstockexchange.com`, add:

| Variable | Visibility | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Public (client + server) | Public key output from `web-push` |
| `VAPID_PRIVATE_KEY` | Secret (server only) | Private key output from `web-push` |
| `VAPID_SUBJECT` | Server | `mailto:alerts@comicbookstockexchange.com` |
| `PUSH_DISPATCH_WEBHOOK_URL` | Optional secret | Optional Edge Function or worker URL that signs & delivers Web Push payloads from `app/api/cron/watchlist-alerts/route.ts` |

Once `NEXT_PUBLIC_VAPID_PUBLIC_KEY` is set and Render redeploys:
- Signed-in users can tap **Enable Push Alerts** on `/watchlist`.
- Subscriptions are saved in `public.push_subscriptions` with user-scoped RLS.
- On iOS, users must first install the PWA via **Share → Add to Home Screen** (iOS requires standalone mode for Web Push).

---

## 2. Packaging Native iOS & Android Apps with Capacitor

[`capacitor.config.ts`](../capacitor.config.ts) is pre-configured for `com.comicbookstockexchange.app` pointing at `https://comicbookstockexchange.com` with dark status bar and splash screen (`#07080B`).

### Prerequisites
- **iOS:** macOS with Xcode 15+, CocoaPods, and an Apple Developer account.
- **Android:** Android Studio (SDK 34+) and a Google Play Console account.

### Step A — Install Capacitor CLI & Platforms (locally or in CI)
```bash
npm install --no-save @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android @capacitor/status-bar @capacitor/splash-screen
npx cap add ios
npx cap add android
```

### Step B — Generate Native Icons & Splash Screens
Using the existing PWA icons in `public/icons/`:
```bash
mkdir -p resources
cp public/icons/icon-512.png resources/icon-only.png
cp public/icons/icon-maskable-512.png resources/icon-foreground.png
npx @capacitor/assets generate --iconBackgroundColor '#07080B' --splashBackgroundColor '#07080B'
```

### Step C — Enable Camera Permissions for Bin Radar UPC Scanning
- **iOS (`ios/App/App/Info.plist`):** Add `NSCameraUsageDescription`:
  > `"ComicBookStockExchange uses the camera to scan comic book UPC barcodes on Bin Radar."`
- **Android (`android/app/src/main/AndroidManifest.xml`):** Ensure `<uses-permission android:name="android.permission.CAMERA" />` is present.

### Step D — Sync & Open Native IDEs
```bash
npx cap sync
npx cap open ios      # Archive & upload to App Store Connect via Xcode
npx cap open android  # Build signed AAB & upload to Google Play Console
```
