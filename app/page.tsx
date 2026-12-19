import { getCurrentUser, getUserCollections, getUserAllCollectionItems, getWatchlistItems } from "@/lib/account/queries";
import { calculateHoldingsSummary } from "@/lib/account/calculations";
import { getFeaturedUniverseComics } from "@/lib/dashboard/queries";
import { MarketUniverse } from "@/components/dashboard/market-universe";
import { MarketBarometerBar } from "@/components/dashboard/market-barometer-bar";
import { FeaturedComicUniverse } from "@/components/dashboard/featured-comic-universe";
import { PriceIntelligenceCoverage } from "@/components/dashboard/price-intelligence-coverage";
import { CatalogEntrySurface } from "@/components/dashboard/catalog-entry-surface";
import { PlatformProvenance } from "@/components/dashboard/platform-provenance";
import { AuthenticatedSnapshot } from "@/components/dashboard/authenticated-snapshot";
import { getPpcfCoverage } from "@/lib/ppcf/queries";
import { calculateMarketIndices } from "@/lib/market/indices";
import { AuthFrontDoor } from "@/components/auth/front-door";
import { SignInForm } from "@/components/auth/sign-in-form";

export const revalidate = 60;

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <AuthFrontDoor forceLogin>
        <SignInForm />
      </AuthFrontDoor>
    );
  }

  const [featuredComics, ppcfCoverage, marketIndices] = await Promise.all([
    getFeaturedUniverseComics(18),
    getPpcfCoverage(),
    calculateMarketIndices(),
  ]);

  const marketMetrics = {
    totalAuthoritativeComics: ppcfCoverage.identityCount == null ? "Unavailable" : ppcfCoverage.identityCount.toLocaleString(),
    panelProfitsIndexed: ppcfCoverage.panelProfitsSourceLinkCount == null ? "Unavailable" : ppcfCoverage.panelProfitsSourceLinkCount.toLocaleString(),
    comicbaseEntities: ppcfCoverage.comicbaseSourceLinkCount == null ? "Unavailable" : ppcfCoverage.comicbaseSourceLinkCount.toLocaleString(),
    gcdBibliographicRecords: ppcfCoverage.gcdSourceLinkCount == null ? "Unavailable" : ppcfCoverage.gcdSourceLinkCount.toLocaleString(),
    baselinePricedRecords: ppcfCoverage.pricedCount == null ? "Unavailable" : ppcfCoverage.pricedCount.toLocaleString(),
    coverMigrationCoverage: "Live PPCF cover fields",
  };

  let userCollections: any[] = [];
  let userCollectionItems: any[] = [];
  let userHoldingsSummary = null;
  let userWatchlist = { items: [] as any[], totalCount: 0 };

  if (user) {
    const [collections, collectionItems, watchlist] = await Promise.all([
      getUserCollections(),
      getUserAllCollectionItems(),
      getWatchlistItems({ limit: 8 }),
    ]);

    userCollections = collections;
    userCollectionItems = collectionItems;
    userHoldingsSummary = calculateHoldingsSummary(collectionItems);
    userWatchlist = watchlist;
  }

  return (
    <div className="w-full max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Authenticated User Snapshot Banner */}
      {user && userHoldingsSummary && (
        <AuthenticatedSnapshot
          user={user}
          collections={userCollections}
          recentItems={userCollectionItems}
          watchlistItems={userWatchlist.items}
          watchlistCount={userWatchlist.totalCount}
          holdingsSummary={userHoldingsSummary}
        />
      )}

      {/* 1. Market Universe Coverage */}
      <MarketUniverse metrics={marketMetrics} />

      {/* 2. Core Market Barometers & Health Indices */}
      <MarketBarometerBar indices={marketIndices} />

      {/* 3. Featured Comic Universe */}
      <FeaturedComicUniverse comics={featuredComics} />

      {/* 3. Catalog Entry Surface */}
      <CatalogEntrySurface />

      {/* 4. Price Intelligence Architecture */}
      <PriceIntelligenceCoverage />

      {/* 5. Platform Provenance Architecture */}
      <PlatformProvenance />
    </div>
  );
}
