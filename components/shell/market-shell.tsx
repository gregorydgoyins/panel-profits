import * as React from "react";
import { headers } from "next/headers";
import { Header } from "./header";
import { NewsRail } from "./news-rail";
import { MarketTelemetryRail } from "./market-telemetry-rail";
import { AssetsRail } from "./assets-rail";
import { EquitiesRail } from "./equities-rail";
import { DiaryRail } from "./diary-rail";
import { Footer } from "./footer";
import { getMarketTelemetry } from "@/lib/dashboard/queries";
import { getSovereignEquities } from "@/lib/equity/canonical-equities";
import { getVerifiedRailCount } from "@/lib/equity/continuous-queue-engine";
import { calculateMarketIndices } from "@/lib/market/indices";
import { getNewsStories } from "@/lib/news/feed";
import { RailVisibility } from "./rail-visibility";
import { MobileRailsGate } from "./mobile-rails-gate";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { MarketClocks } from "./market-clocks";
import { createCachedQuery } from "@/lib/cache/wrapper";

// Shell data is identical for every visitor, so read it once per interval instead of once per page view.
const cachedTelemetry = createCachedQuery(getMarketTelemetry, "shell:telemetry", { ttlSeconds: 300 });
const cachedSovereign = createCachedQuery(getSovereignEquities, "shell:sovereign", { ttlSeconds: 900 });

interface MarketShellProps {
  children: React.ReactNode;
}

// Standalone public routes that must render completely free of trading rails and app header
const STANDALONE_ROUTES = ["/beta", "/donate", "/book", "/podcasts"];

export async function MarketShell({ children }: MarketShellProps) {
  // Read request pathname passed by middleware (x-panel-profits-path)
  const headersList = await headers();
  const pathname = headersList.get("x-panel-profits-path") || "";

  const isStandalone = STANDALONE_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // If visiting /beta, /donate, or /book, render children directly with ZERO market rails or trading headers
  if (isStandalone) {
    return <>{children}</>;
  }

  const isHome = pathname === "/" || pathname === "";

  // Rotate the starting chunk once an hour using the live verified rail count (zero hardcoded universe size).
  const verifiedRailCount = isHome ? await getVerifiedRailCount() : 0;
  const totalChunks = Math.max(1, Math.floor(verifiedRailCount / 260));
  const randomChunk = Math.floor(Date.now() / 3_600_000) % totalChunks;
  const randomInitialOffset = randomChunk * 260;

  // Pure public shell queries (skip heavy sovereign rail query on non-home routes)
  const [telemetry, rawNewsStories, marketIndices, initialEquities] = await Promise.all([
    cachedTelemetry(),
    getNewsStories(20),
    calculateMarketIndices(),
    isHome ? cachedSovereign(40, randomInitialOffset) : Promise.resolve([]),
  ]);

  const newsStories = rawNewsStories.slice(0, 20).map((story) => ({
    ...story,
    summary: story.summary ? story.summary.slice(0, 160) : "",
    content: undefined,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-[#07080B] text-slate-100 antialiased selection:bg-purple-900 selection:text-purple-100">
      {/* Sticky Header Group: Compact Mobile Top Bar (< lg) or Full Desktop Header + Sticky Rails (lg+) */}
      <div className="sticky top-0 z-40 w-full shadow-lg">
        <Header indices={marketIndices} />
        <MobileRailsGate>
          <div className="lg:hidden">
            <MarketClocks indices={marketIndices} />
          </div>
          <RailVisibility setting="newsTicker"><NewsRail initialStories={newsStories} /></RailVisibility>
          <RailVisibility setting="marketTelemetry"><MarketTelemetryRail telemetry={telemetry} /></RailVisibility>
        </MobileRailsGate>
      </div>

      {/* Non-Sticky Flow Rails: Server-rendered only on Home (/) to avoid ~800KB hidden HTML bloat on inner routes */}
      {isHome && (
        <MobileRailsGate>
          <RailVisibility setting="equities"><EquitiesRail items={initialEquities} indices={marketIndices} initialOffset={randomInitialOffset} /></RailVisibility>
          <RailVisibility setting="assets"><AssetsRail /></RailVisibility>
          <RailVisibility setting="diary"><DiaryRail /></RailVisibility>
        </MobileRailsGate>
      )}

      <div id="app-content" className="flex-1 min-w-0">{children}</div>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
