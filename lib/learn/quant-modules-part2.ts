import type { LearnLesson } from "./curriculum";

export const QUANT_MODULES_PART2: LearnLesson[] = [
  {
    slug: "golden-atomic-age-attrition",
    order: 7,
    track: "Era Regimes & Variants",
    level: 2,
    title: "Module 7: Golden & Atomic Age Attrition (1938–1955)",
    subtitle:
      "WWII scrap-paper drives, the 1954 Senate hearings, and why fewer than 6% of Golden Age comics survived.",
    estimatedMinutes: 13,
    labMode: "COMIC_BMAX",
    objectives: [
      "Understand how wartime scrap drives and the 1954 Comics Code shock wiped out 1938–1955 runs.",
      "See why surviving Golden and Atomic Age books have virtually fixed high-grade supply.",
      "Recognize why pedigree collections matter so much in pre-1956 comics.",
    ],
    sections: [
      {
        heading: "Unit 1: WWII Scrap Drives & Paper Shortages",
        paragraphs: [
          "During World War II, paper was a strategic war material. Communities across North America organized neighborhood scrap-paper drives, and kids hauled stacks of Superman, Batman, and Captain America comics to school collection piles to support the war effort.",
          "Combined with aggressive newsstand cover-stripping, roughly 94% of Golden Age comics (1938–1945) disappeared. Today, finding even a low-grade complete copy of a major wartime key is a genuine historical recovery.",
        ],
      },
      {
        heading: "Unit 2: The 1954 Senate Hearings & Atomic Age Collapse",
        paragraphs: [
          "After the war, comic books pivoted toward crime, horror, and science fiction—until 1954, when Dr. Fredric Wertham's book Seduction of the Innocent and televised Senate Subcommittee hearings blamed comics for juvenile delinquency. Bonfires burned comics in schoolyards, wholesalers refused to carry horror titles, and publishers folded overnight.",
          "Because Atomic Age comics (1946–1955) were cheap, disposable entertainment during a moral panic, only about 7.8% survived—and pre-code horror keys in high grade are among the tightest floats in collecting.",
        ],
      },
      {
        heading: "Unit 3: Why 9.8 Supply Is Essentially Frozen",
        paragraphs: [
          "In modern comics, a big price jump pulls thousands of raw copies out of closets and into grading slabs. In the Golden and Atomic Ages, high-grade survivors are so rare (often under one in a thousand copies) that higher prices cannot manufacture new 9.8s.",
          "Nearly every surviving 9.4, 9.6, or 9.8 copy from 1938–1955 comes from a handful of famous original-owner 'pedigree' hoards—collections stored flat in cool, dry closets for half a century.",
        ],
      },
      {
        heading: "Unit 4: Reading Golden & Atomic Census Numbers",
        paragraphs: [
          "When you evaluate a 1940s or early-1950s book, never judge it on a modern scale. A CGC 4.5 or 5.0 Golden Age key with white or off-white pages is often far scarcer—and more liquid—than a modern 9.8 with thousands of copies on the census.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Buying Pre-1956 History",
        paragraphs: [
          "On Golden and Atomic Age keys, prioritize eye appeal, complete pages, and unrestored Universal status over chasing an impossible 9.8. Check page quality and pedigree notes, and verify every transaction against completed auction sales rather than thin asking prices.",
        ],
      },
    ],
    workedExample: {
      title: "Golden & Atomic Cross-Era Leaders",
      detail:
        "Inspect surviving Golden and Atomic Age issues in the live Cross-Era Blue-Chip Index.",
      href: "/screeners",
    },
    underTheHood:
      "Under the Hood: Panel Profits models Platinum (<1938) at 3.50% survival, Golden (1938–1945) at 5.76% survival, and Atomic (1946–1955) at 7.80% survival, with high-grade 9.8 priors between 0.05% and 0.15%.",
    quiz: [
      {
        prompt: "Why do Golden Age (1938–1945) high-grade populations barely grow even when prices double?",
        options: [
          "Grading companies no longer accept pre-1950 comics",
          "WWII paper drives and newsstand pulping destroyed over 94% of copies, leaving almost no untapped raw 9.8s",
          "Publishers reprinted them in 1990",
        ],
        correctIndex: 1,
        explanation: "With ~5.76% overall survival and almost no pristine survivors outside known pedigrees, supply is fundamentally inelastic.",
      },
      {
        prompt: "What event in 1954 devastated Atomic Age crime and horror comic publishers?",
        options: [
          "The invention of the Direct Market",
          "Televised Senate Subcommittee hearings on juvenile delinquency and the Comics Code",
          "The launch of Showcase #4",
        ],
        correctIndex: 1,
        explanation: "The 1954 Senate hearings and resulting Comics Code Authority forced wholesalers to drop pre-code horror and crime lines.",
      },
      {
        prompt: "Roughly what share of Atomic Age (1946–1955) comics survived in any condition?",
        options: ["About 7.8%", "About 68%", "About 93%"],
        correctIndex: 0,
        explanation: "Atomic Age comics survived at roughly 7.80% overall due to distributor returns and moral-panic destruction.",
      },
      {
        prompt: "What is a 'pedigree' collection in Golden Age comics?",
        options: [
          "A collection reprinted in the 1990s",
          "An original-owner hoard preserved flat and cool for decades, yielding most surviving 9.4–9.8 copies",
          "A comic signed by a modern artist",
        ],
        correctIndex: 1,
        explanation: "Famous original-owner pedigrees account for nearly all surviving high-grade pre-1956 books.",
      },
      {
        prompt: "Why is a CGC 5.0 Golden Age key often more liquid than a modern 9.8?",
        options: [
          "Because mid-grade completeness is the realistic standard for 80-year-old newsprint",
          "Because modern 9.8s cannot be sold at auction",
          "Because CGC 5.0 is higher than 9.8",
        ],
        correctIndex: 0,
        explanation: "Collectors of 1940s books actively compete for clean, complete mid-grade copies since high-grade copies rarely surface.",
      },
      {
        prompt: "What happened to many Golden Age comics during WWII?",
        options: [
          "They were donated to neighborhood scrap-paper drives to support the war effort",
          "They were printed on archival plastic",
          "They were stored in Direct Market comic shops",
        ],
        correctIndex: 0,
        explanation: "Wartime scrap-paper drives swept up millions of 1940s comics for recycling.",
      },
    ],
    prevSlug: "conditional-ev-grading-bmax",
    prevTitle: "Module 4: Smart Raw Buying & Grading Math",
    nextSlug: "silver-bronze-structural-break",
    nextTitle: "Module 8: Silver & Bronze Structural Break",
  },
  {
    slug: "silver-bronze-structural-break",
    order: 8,
    track: "Era Regimes & Variants",
    level: 2,
    title: "Module 8: Silver & Bronze Age Structural Break (1956–1983)",
    subtitle:
      "From the 1956 Showcase #4 rebirth to Marvel's explosion and the 1973 Direct Market turning point.",
    estimatedMinutes: 13,
    labMode: "COMIC_BMAX",
    objectives: [
      "Contrast Silver Age newsstand attrition (11% survival) with Bronze Age recovery (23% newsstand vs. 45% Direct).",
      "Understand why 1960s 12-cent keys command massive step-ups between 9.4, 9.6, and 9.8.",
      "Spot Bronze Age newsstand vs. Direct Market opportunities after 1973.",
    ],
    sections: [
      {
        heading: "Unit 1: The Silver Age Rebirth & 12-Cent Newsstands",
        paragraphs: [
          "In 1956, DC's Showcase #4 introduced a new Flash and kicked off the Silver Age, followed in 1961–1963 by Stan Lee, Jack Kirby, and Steve Ditko launching Fantastic Four, Spider-Man, X-Men, and Avengers at Marvel.",
          "Every single Silver Age issue (1956–1969) shipped into returnable newsstand distribution. Between distributor cover-ripping (over 40% returned) and kids reading 12-cent comics until the staples popped, only about 11% of Silver Age copies survived.",
        ],
      },
      {
        heading: "Unit 2: Why the 9.6-to-9.8 Jump Is So Violent",
        paragraphs: [
          "1960s web-press printing was notoriously messy. Comics came off the press with off-center staples, miscut edges, ink smears, and brittle newsprint that yellowed within years. Because so few Silver Age books left the printing press in flawless shape—let alone survived six decades—moving from a CGC 9.4 to a 9.6 or 9.8 often multiplies the price three to eight times.",
        ],
      },
      {
        heading: "Unit 3: The Bronze Age & 1973 Inflection",
        paragraphs: [
          "The Bronze Age (1970–1983) brought grittier storytelling, anti-heroes like Wolverine and Punisher, and—in 1973—the birth of the non-returnable Direct Market. Suddenly, Bronze Age books ordered by comic shops bypassed newsstand pulping altogether.",
          "For a 1975 or 1980 Bronze Age key, Direct Market copies survived at roughly 45% overall, nearly double the 23% survival rate of returnable newsstand copies from the exact same print run.",
        ],
      },
      {
        heading: "Unit 4: Practical Bronze Age Strategy",
        paragraphs: [
          "Because Bronze Age keys sit right between vintage scarcity and modern accessibility, clean 9.4 and 9.6 copies often offer the best risk-adjusted value in the hobby—giving you genuine 1970s newsprint history without paying Platinum-era prices.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Navigating 1956–1983 Keys",
        paragraphs: [
          "For Silver Age keys, inspect restoration and page quality closely. For post-1972 Bronze Age keys, always separate Direct Market from Newsstand copies—and double-check 1974–1976 Marvel issues for intact Marvel Value Stamps before bidding.",
        ],
      },
    ],
    workedExample: {
      title: "Silver & Bronze Grading Arbitrage",
      detail:
        "Inspect live Silver and Bronze Age issues in the Grading Arbitrage screener.",
      href: "/screeners",
    },
    underTheHood:
      "Under the Hood: Panel Profits models Silver Age (1956–1969) at 11.20% survival and Bronze Age (1970–1983) at 23.40% for newsstand copies—rising to 45.00% for post-1972 Direct Market copies where distributor returns drop to zero.",
    quiz: [
      {
        prompt: "Why do Silver Age (1956–1969) keys show such steep price jumps from CGC 9.4 to 9.8?",
        options: [
          "Silver Age comics were never sold on newsstands",
          "Messy 1960s printing and decades of newsprint wear make truly flawless 9.8 survivors extraordinarily rare",
          "CGC charges 10× more to grade 1960s books",
        ],
        correctIndex: 1,
        explanation: "Off-center staples, miscuts, and newsstand handling mean most surviving Silver Age copies top out well below 9.8.",
      },
      {
        prompt: "Which 1956 DC comic is widely recognized as launching the Silver Age?",
        options: ["Action Comics #1", "Showcase #4 (Flash)", "X-Men #1"],
        correctIndex: 1,
        explanation: "Showcase #4 (1956) introduced Barry Allen as the Silver Age Flash and kicked off the superhero revival.",
      },
      {
        prompt: "How did the 1973 Direct Market break affect Bronze Age survival?",
        options: [
          "It cut survival in half",
          "It raised survival from ~23.4% on newsstands to ~45.0% for Direct comic-shop copies",
          "It only applied to Golden Age comics",
        ],
        correctIndex: 1,
        explanation: "Eliminating return pulping on Direct Market orders nearly doubled Bronze Age survival.",
      },
      {
        prompt: "Why do 1974–1976 Marvel Bronze Age keys require careful interior inspection?",
        options: [
          "Kids frequently clipped out the Marvel Value Stamp, triggering a Qualified green label",
          "They have no staples",
          "They were printed without covers",
        ],
        correctIndex: 0,
        explanation: "Clipped Marvel Value Stamps downgrade an otherwise clean copy to a green Qualified label.",
      },
      {
        prompt: "Why do 9.4 and 9.6 slabs often represent strong value in Bronze Age keys?",
        options: [
          "They combine genuine 1970s newsprint scarcity without paying extreme 9.8 convexity multiples",
          "They are rarer than 9.8s",
          "They have zero grading fees",
        ],
        correctIndex: 0,
        explanation: "Avoiding the steep 9.6-to-9.8 multiplier gives vintage exposure at much lower cost per copy.",
      },
      {
        prompt: "Were Silver Age (1956–1969) comics sold through non-returnable Direct Market shops?",
        options: [
          "No—Direct Market terms did not begin until 1973",
          "Yes, starting in 1956",
          "Only in Canada",
        ],
        correctIndex: 0,
        explanation: "All Silver Age issues shipped into returnable newsstand distribution.",
      },
    ],
    prevSlug: "golden-atomic-age-attrition",
    prevTitle: "Module 7: Golden & Atomic Age Attrition",
    nextSlug: "copper-modern-sleepers",
    nextTitle: "Module 9: Copper & Modern Condition Sleepers",
  },
  {
    slug: "copper-modern-sleepers",
    order: 9,
    track: "Era Regimes & Variants",
    level: 3,
    title: "Module 9: Copper & Modern Condition Sleepers (1984–Present)",
    subtitle:
      "Print-run inflation, the 1990s polybag boom, vanishing newsstands, and why certain modern books refuse to grade 9.8.",
    estimatedMinutes: 12,
    labMode: "COMIC_BMAX",
    objectives: [
      "Understand why high survival in 1984–present comics creates massive raw supply.",
      "Spot 'Condition Sleepers'—modern books with sub-35% 9.8 yields caused by black covers or square bindings.",
      "Distinguish gimmick variant scarcity from real manufacturing difficulty.",
    ],
    sections: [
      {
        heading: "Unit 1: The Speculator Boom & Polybagged Millions",
        paragraphs: [
          "By the Copper Age (1984–1991) and Modern boom (1992–2001), collectors were buying multiple copies straight off the shelf and sealing them in bags on release day. X-Men #1 (1991) and X-Force #1 printed millions of copies, and physical survival jumped above 67% on newsstands and 87% to 92% in Direct comic shops.",
          "With so many copies preserved untouched, raw supply for most 1990s books is huge—and prices on common issues stay flat for decades.",
        ],
      },
      {
        heading: "Unit 2: The Hidden Trap — Black Covers & Square Spines",
        paragraphs: [
          "Yet a handful of Copper, Modern, Independent (2002–2016), and Post-Modern (2017+) issues quietly behave like vintage keys in CGC 9.8. Why? Manufacturing physics.",
          "Heavy black or dark-blue ink on cheap newsprint shows every microscopic fingerprint and white spine tick. Square-bound prestige books chip along the spine corners. Foil and embossed covers dent in shipping boxes. On those specific issues, fewer than 35%—sometimes under 10%—of graded copies ever reach 9.8.",
        ],
      },
      {
        heading: "Unit 3: Late-Era Newsstands (2% Share)",
        paragraphs: [
          "Meanwhile, by the 2000s, supermarket and bookstore comic racks had nearly vanished—shrinking newsstand distribution to roughly 2% of print runs. A late-era newsstand copy of a hit Independent or Modern key is often dramatically rarer than a flashy 1:50 store variant.",
        ],
      },
      {
        heading: "Unit 4: How to Hunt Condition Sleepers",
        paragraphs: [
          "Don't assume every post-1984 comic is an easy 9.8. Always check the empirical 9.8 grade yield before assuming you can buy a cheap raw copy and flip it into a gem slab.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Screening Modern Books",
        paragraphs: [
          "Use the Condition Sleepers screener to spot post-1984 issues where fewer than 35% of Universal submissions earn a 9.8, and always cross-check late-era newsstand editions against Direct Market print runs.",
        ],
      },
    ],
    workedExample: {
      title: "Condition Sleepers Screener",
      detail:
        "Browse live Copper, Modern, and Independent issues where empirical 9.8 grade yield sits below 35%.",
      href: "/screeners",
    },
    underTheHood:
      "Under the Hood: Panel Profits flags an issue as a Condition Sleeper when at least 20 Universal copies are graded and fewer than 35% achieve CGC 9.8, despite high overall era survival (67.86% Copper, 84.64% Modern, 93.12% Independent, 97.02% Post-Modern).",
    quiz: [
      {
        prompt: "Why can a 2012 or 2020 comic book still be genuinely scarce in CGC 9.8 despite 93%+ overall survival?",
        options: [
          "Every copy was pulped by newsstands",
          "Black covers, heavy ink, or square bindings cause most graded copies to fall short of 9.8",
          "Modern comics cannot be graded above 9.6",
        ],
        correctIndex: 1,
        explanation: "Manufacturing and cover-ink sensitivity can push empirical 9.8 grade yields below 35% (or even 10%) even when raw copies are plentiful.",
      },
      {
        prompt: "What happened to physical survival rates during the 1990s polybag speculator boom?",
        options: [
          "Survival dropped below 5%",
          "Collectors bagged millions of copies on release day, pushing survival above 84%",
          "Newsstands doubled their market share",
        ],
        correctIndex: 1,
        explanation: "Immediate collector preservation pushed Modern survival to ~84.6% (and over 92% for Direct copies).",
      },
      {
        prompt: "Why are post-2001 Newsstand copies often scarcer than 1:50 store variants?",
        options: [
          "Supermarket and bookstore racks shrank to roughly 2% of total print runs",
          "Newsstands only sold hardcover omnibuses",
          "Store variants were thrown away by shops",
        ],
        correctIndex: 0,
        explanation: "Late-era newsstands represented a tiny 2% channel slice exposed to rough retail handling.",
      },
      {
        prompt: "Before trusting an issue's low empirical 9.8 yield, what minimum graded sample size should you check?",
        options: ["At least 2 copies", "At least 20 Universal graded copies", "Exactly 1 copy"],
        correctIndex: 1,
        explanation: "Panel Profits requires at least 20 Universal graded copies before replacing the era baseline with empirical yield.",
      },
      {
        prompt: "Which physical defect commonly plagues square-bound 1990s prestige formats?",
        options: [
          "Spine corner chipping and paper-roll tears",
          "Missing staples",
          "WWII paper-drive pulping",
        ],
        correctIndex: 0,
        explanation: "Square-bound glue spines chip and crack easily along the top and bottom edges.",
      },
      {
        prompt: "If an issue has 93% physical survival and a 60% 9.8 grade yield, what happens when prices spike?",
        options: [
          "Fresh grading submissions flood the census and compress 9.8 premiums",
          "No new 9.8s can be graded",
          "The issue becomes a Golden Age pedigree",
        ],
        correctIndex: 0,
        explanation: "Large untapped raw 9.8 pools create elastic supply that caps sustained price spikes.",
      },
    ],
    prevSlug: "silver-bronze-structural-break",
    prevTitle: "Module 8: Silver & Bronze Structural Break",
    nextSlug: "cpv-and-specialty-inserts",
    nextTitle: "Module 10: CPVs & Specialty Inserts",
  },
  {
    slug: "cpv-and-specialty-inserts",
    order: 10,
    track: "Era Regimes & Variants",
    level: 3,
    title: "Module 10: Canadian Price Variants & Specialty Inserts",
    subtitle:
      "The real history behind 1982–1986 Canadian Price Variants (4.9%), Whitman multi-packs (2.5%), and Mark Jewelers military inserts (1.5%).",
    estimatedMinutes: 12,
    labMode: "COMIC_BMAX",
    objectives: [
      "Identify authentic 1982–1986 Canadian Price Variants, Whitman packs, and Mark Jewelers inserts.",
      "Understand why these micro-channels carry 15× to 40× smaller surviving pools than Direct Market copies.",
      "Separate genuine distribution variants from modern artificial retailer incentives.",
    ],
    sections: [
      {
        heading: "Unit 1: 1982–1986 Canadian Price Variants",
        paragraphs: [
          "From October 1982 through August 1986, exchange rates pushed Canadian newsstand cover prices higher than U.S. prices (75¢ or 95¢ instead of 60¢ or 75¢). Marvel and DC printed dedicated Canadian cover plates for corner stores across Canada—accounting for roughly 4.9% of total print runs.",
          "Unlike modern store exclusives bought by speculators, Canadian Price Variants were sold exclusively on newsstands, exposed to Canadian winters, shipping wear, and wholesale returns.",
        ],
      },
      {
        heading: "Unit 2: Mark Jewelers — The 1.5% Military-Base Channel",
        paragraphs: [
          "From the 1970s into the early 1990s, Mark Jewelers placed an illustrated jewelry advertisement insert inside comics sold at U.S. military PX exchanges and base newsstands—roughly 1.5% of a print run.",
          "Soldiers and base families read those issues in barracks and moved them across deployments. Finding a Mark Jewelers insert intact and in 9.6 or 9.8 shape is extraordinarily tough.",
        ],
      },
      {
        heading: "Unit 3: Whitman Multi-Packs — The 2.5% Toy-Aisle Survivors",
        paragraphs: [
          "Western Publishing's Whitman division repackaged comics into three-pack polybags sold in department stores and toy aisles—about 2.5% of eligible runs. Tightly shrink-wrapped three-packs crushed spines and corners before kids even opened them.",
        ],
      },
      {
        heading: "Unit 4: Distribution Scarcity vs. Modern Gimmicks",
        paragraphs: [
          "Modern 1:50 or 1:100 retailer incentive covers are scarce only because publishers artificially gate them—and nearly 100% of them go straight into top-loaders. Historical CPVs, Mark Jewelers, and Whitmans are scarce because of real-world distribution attrition.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Authenticating Micro-Editions",
        paragraphs: [
          "Always verify the 75¢/95¢ Canadian price box on 1982–1986 CPVs, check that the Mark Jewelers centerfold ad is still stapled intact, and confirm Whitman diamond logos before paying variant multiples.",
        ],
      },
    ],
    workedExample: {
      title: "CPV & Specialty Variant Multiples",
      detail:
        "Compare live Canadian Price Variant, Mark Jewelers, and Whitman editions in the Edition Mispricing screener.",
      href: "/screeners",
    },
    underTheHood:
      "Under the Hood: Panel Profits allocates 4.9% of parent print runs to 1982–1986 Canadian Price Variants, 2.5% to Whitman multi-packs, and 1.5% to Mark Jewelers inserts before applying era-calibrated newsstand attrition.",
    quiz: [
      {
        prompt: "What makes a 1984 Canadian Price Variant fundamentally different from a modern 1:50 retailer incentive variant?",
        options: [
          "CPVs were distributed exclusively on returnable newsstands with ~4.9% share and real physical attrition",
          "Modern 1:50 variants were only sold in Canada",
          "CPVs were printed on metal foil",
        ],
        correctIndex: 0,
        explanation: "1982–1986 CPVs were real newsstand-only printings subjected to returns and wear, unlike modern incentive covers preserved immediately by shops.",
      },
      {
        prompt: "What window covers the classic 75¢/95¢ Canadian Price Variant era?",
        options: ["1938–1945", "October 1982 – August 1986", "2017–Present"],
        correctIndex: 1,
        explanation: "Exchange-rate differences produced dedicated higher-priced Canadian newsstand covers from late 1982 to mid-1986.",
      },
      {
        prompt: "What happens if a Mark Jewelers insert has been torn out of a Bronze Age comic?",
        options: [
          "It automatically upgrades to 10.0",
          "It loses its Mark Jewelers status and can receive a Qualified/incomplete designation",
          "It becomes a Canadian Price Variant",
        ],
        correctIndex: 1,
        explanation: "An intact centerfold insert is essential to authentic Mark Jewelers provenance.",
      },
      {
        prompt: "Roughly what share of eligible runs went into Whitman multi-pack bags?",
        options: ["About 2.5%", "About 50%", "About 75%"],
        correctIndex: 0,
        explanation: "Whitman multi-pack distribution accounted for roughly 2.5% of eligible print runs.",
      },
      {
        prompt: "Why do 1982–1986 CPVs often have 15× to 40× smaller 9.8 pools than Direct editions?",
        options: [
          "Tiny 4.9% starting share combined with returnable Canadian newsstand attrition",
          "They were banned from CGC",
          "They were only given to creators",
        ],
        correctIndex: 0,
        explanation: "A small initial channel share compounded by rough newsstand handling leaves very few gem-mint survivors.",
      },
      {
        prompt: "Which channel had the smallest initial print-run share among CPV (4.9%), Whitman (2.5%), and Mark Jewelers (1.5%)?",
        options: ["Canadian Price Variants", "Whitman", "Mark Jewelers"],
        correctIndex: 2,
        explanation: "Mark Jewelers military-base inserts represent roughly 1.5% of parent runs.",
      },
    ],
    prevSlug: "copper-modern-sleepers",
    prevTitle: "Module 9: Copper & Modern Condition Sleepers",
    nextSlug: "portfolio-scarcity-scoring",
    nextTitle: "Module 5: Portfolio Scarcity & Capital Allocation",
  },
];
