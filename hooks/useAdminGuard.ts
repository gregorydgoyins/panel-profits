"use client";

import { useEffect, useState } from "react";

export function useAdminGuard() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const hasAuth =
      typeof document !== "undefined" &&
      document.cookie.split("; ").some((c) => c.startsWith("sb-") || c.includes("auth-token"));

    if (!hasAuth) {
      setIsAdmin(false);
      setIsLoading(false);
      return;
    }

    fetch("/api/account/state", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((state) => {
        if (active) setIsAdmin(Boolean(state?.isAdmin));
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { isAdmin, isLoading };
}
