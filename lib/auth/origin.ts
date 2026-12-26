export const CANONICAL_ORIGIN = "https://comicbookstockexchange.com";

/**
 * Return the only production origin allowed to receive auth callbacks.
 * Keeping this explicit prevents an obsolete Render or Vercel deployment from
 * generating OAuth links that send users back to a retired host.
 */
export function getAuthOrigin(currentOrigin?: string): string {
  const origin = (currentOrigin || "").replace(/\/$/, "");

  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return origin;
  }

  return CANONICAL_ORIGIN;
}

export function getAuthRedirectUrl(path: string, currentOrigin?: string): string {
  return `${getAuthOrigin(currentOrigin)}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Resolve the canonical public site origin for SEO and checkout URLs,
 * ignoring Render-provided hostnames.
 */
export function getSiteBaseUrl(): string {
  const envSite = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envSite && !/onrender\.com/i.test(envSite)) {
    return envSite.replace(/\/$/, "");
  }

  return CANONICAL_ORIGIN;
}
