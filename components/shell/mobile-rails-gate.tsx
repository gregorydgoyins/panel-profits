"use client";

import * as React from "react";

export const MOBILE_RAILS_EVENT = "cbse-mobile-rails-toggle";

export function dispatchMobileRailsToggle(force?: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(MOBILE_RAILS_EVENT, {
      detail: typeof force === "boolean" ? { open: force } : undefined,
    })
  );
}

/**
 * Keeps heavy desktop market rails always visible on desktop (lg+) while
 * collapsing them by default on mobile/tablet (< lg) until the user taps the
 * "Live" ticker toggle in the mobile top bar or app drawer.
 */
export function MobileRailsGate({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onToggle = (event: Event) => {
      const detail = (event as CustomEvent<{ open?: boolean }>).detail;
      setMobileOpen((prev) => (typeof detail?.open === "boolean" ? detail.open : !prev));
    };

    window.addEventListener(MOBILE_RAILS_EVENT, onToggle);
    return () => window.removeEventListener(MOBILE_RAILS_EVENT, onToggle);
  }, []);

  return <div className={mobileOpen ? "block" : "hidden lg:block"}>{children}</div>;
}
