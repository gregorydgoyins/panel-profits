import { describe, expect, it } from "vitest";
import {
  extractFandomSynopsis,
  isRawWikitextJunk,
  parseFandomWikitext,
} from "../lib/comics/story-summary";
import { buildSynopsisCrossReferences } from "../lib/comics/synopsis-crossref";

describe("story-summary full-length extraction & pipe-junk protection", () => {
  it("rejects raw MediaWiki template/infobox pipe junk", () => {
    expect(isRawWikitextJunk("| Appearing1 = '''Featured Characters:'''")).toBe(true);
    expect(isRawWikitextJunk("Some lead\n| Synopsis2 = foo")).toBe(true);
    expect(isRawWikitextJunk("{{Comic|title=Test}}")).toBe(true);
    expect(isRawWikitextJunk("Spider-Man swings across Manhattan to confront the Green Goblin.")).toBe(false);
  });

  it("never truncates full Fandom HTML synopses at 900 characters", () => {
    const longPara =
      "Spider-Man battles Doctor Octopus across Manhattan rooftops while Aunt May recovers in Queens. ".repeat(18);
    const html = `<h2>Synopsis for "The Final Chapter"</h2><p>${longPara}</p><p>${longPara}</p><h2>Notes</h2>`;
    const res = extractFandomSynopsis(html);
    expect(res).not.toBeNull();
    expect(res!.text.length).toBeGreaterThan(2000);
    expect(res!.storyTitle).toBe("The Final Chapter");
  });

  it("extracts multi-story Fandom wikitext (Synopsis1 + Synopsis2) without clipping", () => {
    const story1 = "Peter Parker discovers the symbiote suit has a mind of its own as he confronts Hobgoblin across downtown Manhattan. ".repeat(8);
    const story2 = "In the backup feature, Black Cat investigates a rooftop heist tied to the Kingpin's syndicate in Hell's Kitchen. ".repeat(6);
    const wikitext = `{{Marvel Database:Comic Template
| StoryTitle1 = Alien Costume
| Synopsis1 = ${story1}
| StoryTitle2 = Shadows on the Roof
| Synopsis2 = ${story2}
}}`;
    const parsed = parseFandomWikitext(wikitext, "marvel.fandom.com");
    expect(parsed).not.toBeNull();
    expect(parsed!.text).toContain("Alien Costume");
    expect(parsed!.text).toContain("Shadows on the Roof");
    expect(parsed!.text.length).toBeGreaterThan(1400);
  });
});

describe("buildSynopsisCrossReferences (Comic Wiki + Financial Lexicon)", () => {
  it("separates superheroes and villains from Comic Wiki / Fandom and attaches financial lexicon terms", async () => {
    const synopsis =
      "Spider-Man swings over Manhattan to stop Green Goblin and Doctor Doom from seizing an alien artifact. " +
      "Following the first appearance of a major villain, market liquidity and price discovery surge across certified copies.";

    const res = await buildSynopsisCrossReferences(
      synopsis,
      {
        featuredCharacters: [
          { target: "Spider-Man (Peter Parker)", label: "Spider-Man", url: "/wiki/entry/spider-man" },
        ],
        antagonists: [
          { target: "Green Goblin (Norman Osborn)", label: "Green Goblin", url: "/wiki/entry/green-goblin" },
          { target: "Doctor Doom (Victor von Doom)", label: "Doctor Doom", url: "/wiki/entry/doctor-doom" },
        ],
      },
      {
        hasFirstAppearances: true,
        publicationYear: 1964,
        effectivePrice: 4500,
        rawPrice: 900,
        totalGraded: 1200,
        census98Count: 12,
      }
    );

    expect(res.superheroes.some((h) => h.label.toLowerCase().includes("spider-man"))).toBe(true);
    expect(res.villains.some((v) => v.label.toLowerCase().includes("green goblin"))).toBe(true);
    expect(res.villains.some((v) => v.label.toLowerCase().includes("doctor doom"))).toBe(true);

    // Every hero/villain links cleanly to internal Comic Wiki
    for (const e of [...res.superheroes, ...res.villains]) {
      expect(e.wikiHref.startsWith("/wiki/entry/")).toBe(true);
    }

    // Financial lexicon terms cross-referenced from both prose and verified issue context
    const finSlugs = res.financialTerms.map((f) => f.slug);
    expect(finSlugs).toContain("first-appearance-key-issue-premium");
    expect(finSlugs).toContain("scarcity");
    expect(finSlugs).toContain("fair-market-value-fmv-benchmark");
    for (const ft of res.financialTerms) {
      expect(ft.href.startsWith("/lexicon/")).toBe(true);
    }

    // Inline auto-link targets include both villains, heroes, and text-matched financial terms
    expect(res.inlineTargets.some((t) => t.kind === "villain")).toBe(true);
    expect(res.inlineTargets.some((t) => t.kind === "superhero")).toBe(true);
    expect(res.inlineTargets.some((t) => t.kind === "financial")).toBe(true);
  });
});
