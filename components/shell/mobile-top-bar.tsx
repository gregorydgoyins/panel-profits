"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Activity, Search, X } from "lucide-react";
import { HeaderAuth } from "./header-auth";
import { MOBILE_RAILS_EVENT, dispatchMobileRailsToggle } from "./mobile-rails-gate";

export function MobileTopBar() {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [railsOpen, setRailsOpen] = React.useState(false);

  React.useEffect(() => {
    const onToggle = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      setRailsOpen((prev) => (typeof detail?.open === "boolean" ? detail.open : !prev));
    };
    window.addEventListener(MOBILE_RAILS_EVENT, onToggle);
    return () => window.removeEventListener(MOBILE_RAILS_EVENT, onToggle);
  }, []);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    router.push(`/comics?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div
      className="lg:hidden w-full border-b border-slate-800/80 bg-[#07090F]/95 backdrop-blur-xl"
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex h-14 items-center gap-2 px-3">
        {/* Brand Home Link */}
        <Link
          href="/"
          aria-label="ComicBookStockExchange.com Home"
          className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-1 active:opacity-80"
        >
          <Image
            src="/brand/panel-profits-mark.svg"
            alt="CBSE"
            width={28}
            height={28}
            className="h-7 w-7 shrink-0"
            priority
          />
          <span className="hidden xs:inline sm:inline text-[11px] font-bold tracking-[0.14em] text-slate-100 uppercase">
            CBSE
          </span>
        </Link>

        {/* Quick Global Search — 16px font prevents iOS Safari input auto-zoom */}
        <form onSubmit={handleSearch} className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search comic catalog"
            placeholder="Search comics..."
            className="h-10 w-full rounded-lg border border-slate-700/90 bg-[#0C1220] pl-8 pr-8 text-base text-slate-100 outline-none placeholder:text-sm placeholder:text-slate-500 focus:border-cyan-400/70"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        {/* Live Ticker Rails Toggle */}
        <button
          type="button"
          onClick={() => dispatchMobileRailsToggle()}
          aria-expanded={railsOpen}
          aria-label={railsOpen ? "Hide live market tickers" : "Show live market tickers"}
          className={`flex h-10 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            railsOpen
              ? "border-cyan-400/70 bg-cyan-950/60 text-cyan-200"
              : "border-slate-700/90 bg-[#0C1220] text-slate-300 active:bg-slate-800"
          }`}
        >
          <Activity className={`h-3.5 w-3.5 ${railsOpen ? "text-cyan-300" : "text-emerald-400"}`} />
          <span>Live</span>
        </button>

        {/* Compact Account / Sign In */}
        <div className="shrink-0">
          <HeaderAuth compact />
        </div>
      </div>
    </div>
  );
}
