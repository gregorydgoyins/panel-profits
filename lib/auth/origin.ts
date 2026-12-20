const RENDER_ORIGIN = "https://panel-profits.onrender.com";

/**
 * Return the only production origin allowed to receive auth callbacks.
 * Keeping this explicit prevents an obsolete Vercel tab/deployment from
 * generating OAuth links that send users back to a retired host.
 */
export function getAuthOrigin(currentOrigin?: string): string {
  const origin = (currentOrigin || "").replace(/\/$/, "");

  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return origin;
  }

  return RENDER_ORIGIN;
}

export function getAuthRedirectUrl(path: string, currentOrigin?: string): string {
  return `${getAuthOrigin(currentOrigin)}${path.startsWith("/") ? path : `/${path}`}`;
}
