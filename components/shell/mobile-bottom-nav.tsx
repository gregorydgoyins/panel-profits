"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  BookOpen,
  Bookmark,
  BriefcaseBusiness,
  Download,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Newspaper,
  Radar,
  Search,
  Share,
  SlidersHorizontal,
  Swords,
  X,
} from "lucide-react";
import { MOBILE_RAILS_EVENT, dispatchMobileRailsToggle } from "./mobile-rails-gate";
import type { BeforeInstallPromptEvent } from "./pwa-register";

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const PRIMARY_TABS = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/market", label: "Markets", icon: BarChart3 },
  { href: "/comics", label: "Comics", icon: Search },
  { href: "/learn", label: "Learn", icon: GraduationCap },
] as const;

const QUICK_TOOLS = [
  { href: "/bin-radar", label: "Bin Radar", sub: "Show & box scanner", icon: Radar },
  { href: "/screeners", label: "Screeners", sub: "EV & mispricings", icon: SlidersHorizontal },
  { href: "/collection", label: "Portfolio", sub: "Holdings & P/L", icon: BriefcaseBusiness },
  { href: "/watchlist", label: "Watchlist", sub: "Target buy alerts", icon: Bookmark },
] as const;

const EXPLORE_LINKS = [
  { href: "/equities", label: "Equities Floor", icon: Activity },
  { href: "/news", label: "News Wire", icon: Newspaper },
  { href: "/research", label: "Research Hub", icon: FileText },
  { href: "/methodology", label: "Methodology", icon: FileText },
  { href: "/wiki", label: "Comic Wiki", icon: BookOpen },
  { href: "/lexicon", label: "Market Lexicon", icon: BookOpen },
  { href: "/firms", label: "Firms", icon: BriefcaseBusiness },
  { href: "/battle", label: "Battle Arena", icon: Swords },
  { href: "/podcasts", label: "Podcasts", icon: Newspaper },
  { href: "/book", label: "The Book", icon: BookOpen },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname() || "/";
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [railsOpen, setRailsOpen] = React.useState(false);
  const [installPrompt, setInstallPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [showIosTip, setShowIosTip] = React.useState(false);

  // Close drawer automatically on navigation
  React.useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Sync live rails state & PWA install prompt availability
  React.useEffect(() => {
    const onRailsToggle = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      setRailsOpen((prev) => (typeof detail?.open === "boolean" ? detail.open : !prev));
    };

    const syncInstall = () => {
      setInstallPrompt(window.__cbseInstallPrompt || null);
    };

    syncInstall();

    const ua = navigator.userAgent || "";
    const isIos = /iphone|ipad|ipod/i.test(ua);
    const isStandalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setShowIosTip(isIos && !isStandalone);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };

    window.addEventListener(MOBILE_RAILS_EVENT, onRailsToggle);
    window.addEventListener("cbse-install-available", syncInstall);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener(MOBILE_RAILS_EVENT, onRailsToggle);
      window.removeEventListener("cbse-install-available", syncInstall);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  async function handleInstallClick() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice.catch(() => null);
    window.__cbseInstallPrompt = null;
    setInstallPrompt(null);
  }

  return (
    <>
      {/* Bottom Sheet App Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="ComicBookStockExchange mobile menu"
        >
          {/* Tap outside to dismiss */}
          <button
            type="button"
            aria-label="Close menu backdrop"
            className="flex-1 w-full cursor-default"
            onClick={() => setDrawerOpen(false)}
          />

          <div
            className="w-full max-h-[82dvh] overflow-y-auto rounded-t-2xl border-t border-slate-700/80 bg-[#090D16] px-4 pt-3 text-slate-100 shadow-2xl"
            style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
          >
            {/* Grab Handle */}
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-700" />

            {/* Sheet Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-400">
                  Mobile Exchange Desk
                </p>
                <p className="text-sm font-bold text-slate-100">ComicBookStockExchange.com</p>
              </div>
              <button
                type="button"
                aria-label="Close mobile menu"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-300 active:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Install App Banner (Chrome/Android native prompt or iOS Safari tip) */}
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-cyan-500/40 bg-cyan-950/30 px-3.5 py-3 text-left active:bg-cyan-950/50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
                    <Download className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-100">Install CBSE Mobile App</p>
                    <p className="text-[11px] text-slate-400">
                      Add to home screen for full-screen launch
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-md bg-cyan-400 px-2.5 py-1 text-[11px] font-bold text-slate-950">
                  Install
                </span>
              </button>
            )}

            {!installPrompt && showIosTip && (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-slate-800 bg-[#0D1322] px-3.5 py-2.5 text-[11px] text-slate-300">
                <Share className="h-4 w-4 shrink-0 text-cyan-400" />
                <span>
                  Install as an app: tap <strong className="text-white">Share</strong> then{" "}
                  <strong className="text-white">Add to Home Screen</strong>.
                </span>
              </div>
            )}

            {/* Quick Tools 2x2 */}
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500">
                Trading &amp; Field Tools
              </p>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_TOOLS.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex min-h-[56px] items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors ${
                        active
                          ? "border-cyan-500/60 bg-cyan-950/40 text-white"
                          : "border-slate-800/90 bg-[#0E1422] text-slate-200 active:bg-slate-800"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-cyan-400" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">{item.label}</p>
                        <p className="truncate text-[10px] text-slate-400">{item.sub}</p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Explore & Research */}
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500">
                Explore &amp; Reference
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {EXPLORE_LINKS.map((item) => {
                  const Icon = item.icon;
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex min-h-[44px] items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                        active
                          ? "border-cyan-500/50 bg-cyan-950/35 text-cyan-200"
                          : "border-slate-800/70 bg-[#0B101C] text-slate-300 active:bg-slate-800"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Live Ticker Rails & Feedback Controls */}
            <div className="mt-4 border-t border-slate-800/80 pt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  dispatchMobileRailsToggle();
                  setDrawerOpen(false);
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#0E1422] px-3 text-xs font-semibold text-slate-200 active:bg-slate-800"
              >
                <Activity className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="truncate">{railsOpen ? "Hide Live Rails" : "Live Rails"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  window.dispatchEvent(new Event("cbse-open-feedback"));
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-950/30 px-3 text-xs font-semibold text-cyan-200 active:bg-cyan-950/60"
              >
                <span>Beta Feedback</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Native-Style Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile primary navigation"
        className="fixed inset-x-0 bottom-0 z-40 lg:hidden border-t border-slate-800/90 bg-[#080B12]/95 backdrop-blur-xl shadow-[0_-8px_28px_rgba(0,0,0,0.65)]"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-5">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isRouteActive(pathname, tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-semibold tracking-wide transition-colors ${
                  active ? "text-cyan-300" : "text-slate-400 active:text-slate-100"
                }`}
              >
                {active && (
                  <span className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-cyan-400" />
                )}
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? "Close menu" : "Open more menu"}
            className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[10px] font-semibold tracking-wide transition-colors ${
              drawerOpen ? "text-cyan-300" : "text-slate-400 active:text-slate-100"
            }`}
          >
            {drawerOpen && (
              <span className="absolute top-0 left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-cyan-400" />
            )}
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            <span>Menu</span>
          </button>
        </div>
      </nav>
    </>
  );
}
