import {
  findLoreEntitiesInTextAsync,
  GENERIC_REAL_WORLD_LOCATIONS,
  LORE_OBSCURE_COLLISION_BLOCKLIST,
  type LoreEntitySummary,
} from "@/lib/wiki/lore-search";
import { findCbrTermsInText, getCbrTermBySlug } from "@/lib/lexicon/cbr-lexicon";
import type { StorySummary } from "@/lib/comics/story-summary";

export type CrossRefEntityRole = "superhero" | "villain" | "character" | "team" | "location" | "item";

export interface SynopsisCrossRefEntity {
  slug: string;
  label: string;
  target: string;
  role: CrossRefEntityRole;
  universe?: string;
  wikiHref: string;
  isFirstApp?: boolean;
  summary?: string;
}

export interface SynopsisFinancialTerm {
  slug: string;
  term: string;
  category: string;
  translation: string;
  href: string;
  matchReason: "text" | "issue_context";
  matchedText?: string;
}

export interface InlineCrossRefTarget {
  phrase: string;
  href: string;
  kind: CrossRefEntityRole | "financial";
  tooltip: string;
}

export interface SynopsisMarketContext {
  hasFirstAppearances?: boolean;
  publicationYear?: number | null;
  effectivePrice?: number | null;
  rawPrice?: number | null;
  totalGraded?: number | null;
  census98Count?: number | null;
  keyStatus?: string | null;
  scarcityTier?: string | null;
}

export interface SynopsisCrossRefResult {
  superheroes: SynopsisCrossRefEntity[];
  villains: SynopsisCrossRefEntity[];
  otherCharacters: SynopsisCrossRefEntity[];
  teamsAndWorld: SynopsisCrossRefEntity[];
  financialTerms: SynopsisFinancialTerm[];
  inlineTargets: InlineCrossRefTarget[];
}

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function stripMarkdownLinks(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(((?:[^()\s]+|\([^()\s]*\))+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
}

const KNOWN_VILLAIN_NAME_RE =
  /^(?:the\s+)?(darkseid|thanos|magneto|doctor doom|dr\.?\s*doom|green goblin|hobgoblin|joker|lex luthor|brainiac|venom|carnage|kingpin|red skull|ultron|loki|galactus|apocalypse|sabretooth|mystique|bane|riddler|penguin|scarecrow|two-face|ra's al ghul|deathstroke|reverse-flash|sinestro|black adam|cheetah|knull|mephisto|kang|doctor octopus|doc ock|electro|vulture|mysterio|kraven|sandman|lizard|bullseye|taskmaster|juggernaut|mr\.?\s*sinister|mister sinister|hela|mandarin|modok|dormammu|annihilus|baron zemo|general zod|doomsday|bizarro|poison ivy|catwoman|harley quinn|mr\.?\s*freeze|clayface|killer croc|gorilla grodd|captain cold|black manta|ocean master|metallo|parasite|toy?man|shredder|krang|megatron|starscream|darth vader|emperor palpatine|darth maul|boba fett|violator|malebolgia|sinister six|brotherhood of (?:evil )?mutants|hydra|a\.i\.m\.|legion of doom|injustice league|hellfire club)$/i;

const KNOWN_HERO_NAME_RE =
  /^(?:the\s+)?(spider-man|batman|superman|wonder woman|wolverine|iron man|captain america|thor|hulk|incredible hulk|flash|green lantern|aquaman|daredevil|punisher|deadpool|black panther|doctor strange|dr\.?\s*strange|silver surfer|scarlet witch|vision|hawkeye|black widow|cyclops|storm|jean grey|rogue|gambit|nightcrawler|beast|colossus|iceman|professor x|charles xavier|mister fantastic|invisible woman|human torch|thing|robin|nightwing|batgirl|supergirl|green arrow|black canary|martian manhunter|cyborg|shazam|captain marvel|ms\.?\s*marvel|miles morales|spider-gwen|ghost-spider|ant-man|wasp|luke cage|iron fist|jessica jones|moon knight|blade|ghost rider|she-hulk|spawn|hellboy|invincible|luke skywalker|han solo|princess leia|obi-wan kenobi|yoda|optimus prime|bumblebee|leonardo|donatello|raphael|michelangelo|avengers|x-men|fantastic four|justice league|teen titans|guardians of the galaxy)$/i;

const VILLAIN_BIO_ROLE_RE =
  /\b(is a (?:fictional )?supervillain|was a (?:fictional )?supervillain|is an? (?:evil|criminal|villainous)|supervillain(?:ess)? appearing|main antagonist|primary antagonist|arch-?enemy of|nemesis of|criminal mastermind|crime lord)\b/i;

const HERO_BIO_ROLE_RE =
  /\b(is a (?:fictional )?superhero|was a (?:fictional )?superhero|superhero(?:ine)? appearing|masked vigilante|crime-?fighter|protagonist|founding member of the (?:avengers|x-men|justice league|fantastic four))\b/i;

function classifyCharacterRole(
  label: string,
  opts: {
    isExplicitAntagonist: boolean;
    isExplicitFeaturedOrSupporting: boolean;
    alignment?: string;
    summary?: string;
  }
): "superhero" | "villain" | "character" {
  if (opts.isExplicitAntagonist) return "villain";

  const cleanLabel = label.trim();
  if (KNOWN_VILLAIN_NAME_RE.test(cleanLabel)) return "villain";
  if (KNOWN_HERO_NAME_RE.test(cleanLabel)) return "superhero";

  const align = (opts.alignment || "").toLowerCase();
  if (/(bad|evil|villain|criminal|antagonist)/.test(align)) return "villain";
  if (/(good|hero|superhero)/.test(align)) return "superhero";

  const bioLead = (opts.summary || "").slice(0, 260);
  if (VILLAIN_BIO_ROLE_RE.test(bioLead)) return "villain";
  if (HERO_BIO_ROLE_RE.test(bioLead)) return "superhero";

  if (opts.isExplicitFeaturedOrSupporting) return "superhero";
  return "character";
}

function isSafeInlinePhrase(phrase: string): boolean {
  const trimmed = phrase.trim();
  if (trimmed.length < 3 || trimmed.length > 48) return false;
  const lower = trimmed.toLowerCase();
  if (GENERIC_REAL_WORLD_LOCATIONS.has(lower) || LORE_OBSCURE_COLLISION_BLOCKLIST.has(lower)) return false;
  if (/^(unnamed|numerous|various|unidentified|unknown)\b/i.test(trimmed)) return false;
  if (/^(earth|man|woman|boy|girl|guard|police|soldier|doctor|captain|agent|mr|mrs|ms|dr)$/i.test(trimmed)) {
    return false;
  }
  return true;
}

/**
 * Cross-references a comic's narrative synopsis against:
 *  1) Our internal 224k-page Comic Wiki (`ppcf_wiki_pages` + multi-universe index) and issue
 *     appearances, classifying entities cleanly into Superheroes, Villains, Characters, and Teams/World.
 *  2) Our 4,653-term Panel Profits / Investopedia Financial Lexicon (`lib/lexicon/cbr-lexicon.ts`),
 *     combining direct text matches with strictly verified issue-level market mechanics terms.
 */
export async function buildSynopsisCrossReferences(
  synopsisText: string,
  summaryEntities?: StorySummary["entities"],
  marketContext?: SynopsisMarketContext
): Promise<SynopsisCrossRefResult> {
  const plainText = stripMarkdownLinks(synopsisText || "");

  const explicitAntagonistSlugs = new Set<string>();
  const explicitHeroSlugs = new Set<string>();
  const entityBySlug = new Map<string, SynopsisCrossRefEntity>();

  const registerFandomList = (
    list: StorySummary["entities"] extends undefined ? never : Array<{ target: string; label: string; url: string; isFirstApp?: boolean }> | undefined,
    forcedRole: CrossRefEntityRole | "auto_hero" | "auto_villain"
  ) => {
    for (const item of list ?? []) {
      const label = (item.label || item.target || "").replace(/\s*\([^)]*\)/g, "").trim();
      const slug = toSlug(item.target || label);
      if (!label || !slug || label.length < 2) continue;
      if (/^(unnamed|numerous|unidentified|glossary:)/i.test(label)) continue;

      if (forcedRole === "auto_villain") explicitAntagonistSlugs.add(slug);
      if (forcedRole === "auto_hero") explicitHeroSlugs.add(slug);

      const resolvedRole: CrossRefEntityRole =
        forcedRole === "auto_villain"
          ? "villain"
          : forcedRole === "auto_hero"
          ? classifyCharacterRole(label, {
              isExplicitAntagonist: explicitAntagonistSlugs.has(slug),
              isExplicitFeaturedOrSupporting: true,
            })
          : forcedRole;

      const existing = entityBySlug.get(slug);
      if (!existing) {
        entityBySlug.set(slug, {
          slug,
          label,
          target: item.target || label,
          role: resolvedRole,
          wikiHref: `/wiki/entry/${encodeURIComponent(slug)}`,
          isFirstApp: item.isFirstApp === true,
        });
      } else {
        if (item.isFirstApp) existing.isFirstApp = true;
        if (resolvedRole === "villain") existing.role = "villain";
      }
    }
  };

  registerFandomList(summaryEntities?.antagonists, "auto_villain");
  registerFandomList(summaryEntities?.firstAppearances, "auto_hero");
  registerFandomList(summaryEntities?.featuredCharacters, "auto_hero");
  registerFandomList(summaryEntities?.supportingCharacters, "auto_hero");
  registerFandomList(summaryEntities?.otherCharacters, "character");
  registerFandomList(summaryEntities?.locations, "location");
  registerFandomList(summaryEntities?.items, "item");
  registerFandomList(summaryEntities?.vehicles, "item");

  // Live Comic Wiki lookup across all 7 universes (ppcf_wiki_pages + multi_universe_character_index)
  let wikiMatches: LoreEntitySummary[] = [];
  if (plainText.length >= 40) {
    try {
      wikiMatches = await findLoreEntitiesInTextAsync(plainText, 36);
    } catch {
      wikiMatches = [];
    }
  }

  for (const lore of wikiMatches) {
    const cleanLabel = (lore.title || "").replace(/\s*\([^)]*\)/g, "").trim();
    const slug = lore.slug || toSlug(cleanLabel);
    if (!cleanLabel || !slug) continue;
    if (GENERIC_REAL_WORLD_LOCATIONS.has(cleanLabel.toLowerCase())) continue;
    if (LORE_OBSCURE_COLLISION_BLOCKLIST.has(cleanLabel.toLowerCase())) continue;

    let role: CrossRefEntityRole;
    if (lore.type === "team") {
      role = "team";
    } else if (lore.type === "location") {
      role = "location";
    } else if (lore.type === "item") {
      role = "item";
    } else {
      role = classifyCharacterRole(cleanLabel, {
        isExplicitAntagonist: explicitAntagonistSlugs.has(slug),
        isExplicitFeaturedOrSupporting: explicitHeroSlugs.has(slug),
        alignment: lore.alignment,
        summary: lore.summary,
      });
    }

    const existing = entityBySlug.get(slug);
    if (existing) {
      existing.universe = lore.universe || existing.universe;
      existing.summary = lore.summary || existing.summary;
      existing.wikiHref = `/wiki/entry/${encodeURIComponent(lore.slug)}`;
      if (role === "villain" || (existing.role === "character" && role === "superhero")) {
        existing.role = role;
      }
    } else {
      entityBySlug.set(slug, {
        slug: lore.slug,
        label: cleanLabel,
        target: lore.title,
        role,
        universe: lore.universe,
        wikiHref: `/wiki/entry/${encodeURIComponent(lore.slug)}`,
        summary: lore.summary || undefined,
      });
    }
  }

  const superheroes: SynopsisCrossRefEntity[] = [];
  const villains: SynopsisCrossRefEntity[] = [];
  const otherCharacters: SynopsisCrossRefEntity[] = [];
  const teamsAndWorld: SynopsisCrossRefEntity[] = [];

  for (const entity of entityBySlug.values()) {
    if (entity.role === "villain") villains.push(entity);
    else if (entity.role === "superhero") superheroes.push(entity);
    else if (entity.role === "character") otherCharacters.push(entity);
    else teamsAndWorld.push(entity);
  }

  // Financial Lexicon Cross-Referencing (4,653-term Panel Profits / Investopedia dictionary)
  const financialTerms: SynopsisFinancialTerm[] = [];
  const seenFinSlugs = new Set<string>();

  const pushFinTerm = (slug: string, matchReason: "text" | "issue_context", matchedText?: string) => {
    const entry = getCbrTermBySlug(slug);
    if (!entry || seenFinSlugs.has(entry.slug)) return;
    seenFinSlugs.add(entry.slug);
    financialTerms.push({
      slug: entry.slug,
      term: entry.term,
      category: entry.category,
      translation: entry.panel_profits_translation || entry.investopedia_definition || "",
      href: `/lexicon/${encodeURIComponent(entry.slug)}`,
      matchReason,
      matchedText,
    });
  };

  // 1. Direct text matches inside the synopsis prose
  try {
    const directFinMatches = findCbrTermsInText(plainText, 8);
    for (const m of directFinMatches) {
      pushFinTerm(m.entry.slug, "text", m.matchedText);
    }
  } catch {
    /* keep contextual fallback */
  }

  // 2. Strictly verified issue-context financial terms (driven exclusively by real issue facts)
  const hasDebut =
    marketContext?.hasFirstAppearances ||
    (summaryEntities?.firstAppearances?.length ?? 0) > 0 ||
    /\b(first appearance|debuts?|origin of|introduces)\b/i.test(plainText);

  if (hasDebut) {
    pushFinTerm("first-appearance-key-issue-premium", "issue_context");
    pushFinTerm("conglomerate-media-catalyst-equity-correlation", "issue_context");
  }

  const isVintageOrScarce =
    (marketContext?.publicationYear != null && marketContext.publicationYear < 1980) ||
    (marketContext?.census98Count != null && marketContext.census98Count > 0 && marketContext.census98Count <= 50) ||
    /scarce|rare|sovereign|vault/i.test(marketContext?.scarcityTier || "");

  if (isVintageOrScarce) {
    pushFinTerm("scarcity", "issue_context");
  }

  if (marketContext?.effectivePrice != null && marketContext.effectivePrice > 0) {
    pushFinTerm("fair-market-value-fmv-benchmark", "issue_context");
  }

  if (
    marketContext?.effectivePrice != null &&
    marketContext?.rawPrice != null &&
    marketContext.effectivePrice > marketContext.rawPrice * 1.5
  ) {
    pushFinTerm("grade-compression", "issue_context");
    pushFinTerm("bid-ask-spread-fmv-liquidity-spread", "issue_context");
  }

  if (marketContext?.totalGraded != null && marketContext.totalGraded > 0) {
    pushFinTerm("market-capitalization-asset-float-cap", "issue_context");
    pushFinTerm("liquidity", "issue_context");
  } else {
    pushFinTerm("price-discovery", "issue_context");
  }

  // Build inline auto-link targets (sorted longest-first to avoid partial sub-word collisions)
  const inlineTargets: InlineCrossRefTarget[] = [];
  const seenPhrases = new Set<string>();

  const addInline = (phrase: string, href: string, kind: InlineCrossRefTarget["kind"], tooltip: string) => {
    if (!isSafeInlinePhrase(phrase)) return;
    const key = phrase.toLowerCase();
    if (seenPhrases.has(key)) return;
    seenPhrases.add(key);
    inlineTargets.push({ phrase, href, kind, tooltip });
  };

  for (const e of [...villains, ...superheroes, ...otherCharacters, ...teamsAndWorld]) {
    const roleLabel =
      e.role === "villain"
        ? "Villain · Comic Wiki"
        : e.role === "superhero"
        ? "Superhero · Comic Wiki"
        : `${e.role.charAt(0).toUpperCase() + e.role.slice(1)} · Comic Wiki`;
    addInline(e.label, e.wikiHref, e.role, `${e.label} (${roleLabel}${e.universe ? ` · ${e.universe}` : ""})`);
  }

  for (const fin of financialTerms) {
    if (fin.matchReason === "text" && fin.matchedText) {
      addInline(fin.matchedText, fin.href, "financial", `${fin.term} — ${fin.translation.slice(0, 140)}`);
    }
  }

  inlineTargets.sort((a, b) => b.phrase.length - a.phrase.length);

  return {
    superheroes: superheroes.slice(0, 24),
    villains: villains.slice(0, 24),
    otherCharacters: otherCharacters.slice(0, 18),
    teamsAndWorld: teamsAndWorld.slice(0, 18),
    financialTerms: financialTerms.slice(0, 10),
    inlineTargets: inlineTargets.slice(0, 48),
  };
}
