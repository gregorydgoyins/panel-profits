import Link from "next/link";
import Image from "next/image";
import { SystemClock } from "./system-clock";
import { PrimaryNav } from "./primary-nav";
import { PlayerSettings } from "./player-settings";
import { RailsDropdown } from "./rails-dropdown";
import { MarketClocks } from "./market-clocks";
import { HeaderAuth, HeaderOperatorBadge } from "./header-auth";
import { MobileTopBar } from "./mobile-top-bar";
import { calculateMarketIndices, type MarketIndexRecord } from "@/lib/market/indices";

interface HeaderProps {
  indices?: MarketIndexRecord[];
}

export async function Header({ indices }: HeaderProps = {}) {
  const resolvedIndices = indices ?? (await calculateMarketIndices());
  return (
    <>
      <MobileTopBar />
      <header className="hidden lg:block relative z-30 w-full border-b border-slate-800/80 bg-[#090A0E]/95 backdrop-blur-md">
        {/* Top Compact Identity Row */}
        <div className="border-b border-slate-800/50 px-3 sm:px-4 py-1.5 bg-[#06070A]">
          <div className="flex w-full items-center justify-between gap-2 sm:gap-4 min-w-0">
            <Link href="/" className="flex min-w-0 items-center gap-2">
              <Image src="/brand/panel-profits-mark.svg" alt="ComicBookStockExchange.com" width={28} height={28} className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" priority />
              <div className="flex min-w-0 items-center gap-1.5 text-[11px] tracking-wider">
                <span className="truncate text-slate-100 font-bold uppercase tracking-wider">COMICBOOKSTOCKEXCHANGE.COM</span>
                <span className="hidden sm:inline text-slate-600">·</span>
                <span className="text-[10px] text-cyan-400 uppercase tracking-widest hidden sm:inline">
                  AUTONOMOUS COMIC EQUITY EXCHANGE
                </span>
              </div>
            </Link>

            <div className="flex shrink-0 items-center gap-2 sm:gap-4 text-[11px]">
              <SystemClock />
              <RailsDropdown />
              <PlayerSettings />
              <HeaderOperatorBadge />
            </div>
          </div>
        </div>

        <MarketClocks indices={resolvedIndices} />

        <div className="px-3 sm:px-4">
          <div className="flex min-h-12 w-full items-center justify-between gap-2 sm:gap-4">
            <PrimaryNav />

            {/* Right Action: Account or Sign In */}
            <div className="flex shrink-0 items-center gap-2">
              <HeaderAuth />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
