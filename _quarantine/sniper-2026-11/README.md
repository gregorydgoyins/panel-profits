# Sniper (quarantined, dead code)

Sniper was a teaching/paper-trading test built around eBay listings. It grew into the main site, so in Nov 2026 it was
pulled out. Nothing in `app/`, `lib/`, or `components/` imports from here, and this folder is excluded from
type-check, lint, knip and tests (`tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`).

- Routes (`app/sniper`, `app/api/sniper/*`, `app/api/cron/sniper-*`) are removed from the build. `proxy.ts` also answers 410
  for those paths unless `SNIPER_ENABLED=true`.
- Shared evidence code that the wiki/comics pages genuinely use was moved to `lib/market-evidence/` and
  `components/market/` (candles, census-population, guide-history, listing-writeup, research-title, research-types,
  stored-market-evidence, videos, writeup-schema, LotGuideChart).
- `lib/sniper/prepare-writeups.removed.ts.txt` is the batch worker removed from `listing-writeup.ts`.
- To revive: move folders back, restore the tests, remove the guard in `proxy.ts`, and set `SNIPER_ENABLED=true`.
