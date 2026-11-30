import { timingSafeEqual } from "crypto";

/**
 * Scheduled/maintenance endpoints accept only `Authorization: Bearer <secret>` where the secret is
 * CRON_SECRET or GPA_INGESTION_SECRET. No user-agent trust, no secrets in URLs, and no open fallback in
 * production. Outside production with no secret configured, local development may call them freely.
 */
export function isCronAuthorized(headers: Headers): boolean {
  const secrets = [process.env.CRON_SECRET, process.env.GPA_INGESTION_SECRET].filter((s): s is string => Boolean(s));
  if (secrets.length === 0) return process.env.NODE_ENV !== "production";
  const bearer = (headers.get("authorization") || "").replace(/^Bearer /, "");
  if (!bearer) return false;
  const given = Buffer.from(bearer);
  return secrets.some((s) => {
    const want = Buffer.from(s);
    return want.length === given.length && timingSafeEqual(want, given);
  });
}
