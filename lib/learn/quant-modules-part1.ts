import type { LearnLesson } from "./curriculum";

export const QUANT_MODULES_PART1: LearnLesson[] = [
  {
    slug: "nine-era-physical-survival",
    order: 1,
    track: "Physical Supply & Attrition Physics",
    level: 1,
    title: "Module 1: Why Old Comics Vanish — The Nine Publishing Eras",
    subtitle:
      "How newsstand cover-stripping, wartime scrap drives, attic moisture, and the 1973 Direct Market changed comic survival forever.",
    estimatedMinutes: 14,
    labMode: "COMIC_BMAX",
    objectives: [
      "Understand why a comic's original print run tells you almost nothing about how many copies still exist today.",
      "Trace the two real-world filters every comic faces: unsold newsstand returns and decades of household attrition.",
      "Spot why 1973 marks the single biggest dividing line in comic book supply.",
    ],
    sections: [
      {
        heading: "Unit 1: The Print-Run Illusion",
        paragraphs: [
          "Every new collector eventually hears a staggering number: Action Comics #1 had an estimated print run of 200,000 copies, and mid-1960s Amazing Spider-Man issues routinely printed 300,000 or more. If you stop there, those books sound common. Yet in the real world, a 1938 Superman issue is a museum piece, and a high-grade 1963 Spider-Man brings five or six figures.",
          "The reason is simple: printing a comic book is only the starting line. Between the printing press and a modern collector's Mylar bag, every comic had to survive two brutal filters—first getting sold at all, and then surviving decades of ordinary American life.",
        ],
      },
      {
        heading: "Unit 2: Cover-Ripping on the Newsstand",
        paragraphs: [
          "For the first thirty-five years of comic book history, comics were sold like milk and newspapers on corner newsstands, drugstore spinner racks, and grocery checkout aisles. Shopkeepers did not want to get stuck paying for unsold magazines at the end of the month, so wholesale distributors offered them a deal: rip the top half of the cover off any unsold comic, mail the torn masthead back for a refund, and throw the coverless guts into the trash or a pulping bin.",
          "Depending on the decade, between a quarter and two-thirds of an entire print run never even made it into a reader's hands. Those copies were destroyed before they were a month old.",
        ],
      },
      {
        heading: "Unit 3: Attics, Basements & Mothers Cleaning Closets",
        paragraphs: [
          "The copies that actually sold for ten or twelve cents were bought by eight-year-old kids—not institutional archivists. They were rolled up into back pockets, traded on school buses, read on rainy porches, and stacked in damp basements. When those kids left for college or military service, boxes of comics were routinely tossed in the trash or donated to neighborhood paper drives.",
          "Across nine distinct publishing eras, that combination of newsstand returns and household wear leaves wildly different survival rates: roughly 3.5% for pre-1938 Platinum books, under 6% for Golden Age WWII books, around 11% for the Silver Age, 23% for the Bronze Age, and nearly 97% for modern cardstock comics printed after 2017.",
        ],
      },
      {
        heading: "Unit 4: Phil Seuling and the 1973 Direct Market Break",
        paragraphs: [
          "In 1973, a Brooklyn schoolteacher and convention organizer named Phil Seuling struck a landmark deal with publishers: specialty comic book shops could buy comics at a steeper wholesale discount if they agreed to give up return privileges. No cover-ripping, no pulping.",
          "That single business change split comic history in two. From 1973 onward, a Direct Market copy ordered by a comic shop had zero wholesale return destruction. Even better for condition, adult collectors and shop owners immediately bagged and boarded those books—meaning a 1984 Direct Market issue survived at dramatically higher rates than a 1984 newsstand copy of the exact same story.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Using Era Survival on the Desk",
        paragraphs: [
          "Whenever you evaluate a key issue, start with its publication year and retail channel before looking at price. A 1965 Silver Age issue lived through 44% newsstand returns and sixty years of household attrition; a 1991 Direct Market issue lived through zero wholesale returns and immediate Mylar storage.",
          "Open any comic's Supply Tear Sheet on Panel Profits to trace the entire funnel from original print run down to surviving physical copies and theoretical 9.8 candidates.",
        ],
      },
    ],
    workedExample: {
      title: "Amazing Spider-Man #252 (1984, Copper Age)",
      detail:
        "Compare a Copper Age Direct Market copy (no wholesale returns, ~87% survival) against a newsstand copy of the same issue (~68% survival after distributor returns).",
      href: "/comics/4991236#supply-tear-sheet",
    },
    underTheHood:
      "Under the Hood: Panel Profits estimates total surviving supply by multiplying the share of copies that survived newsstand returns by the share that survived household attrition over time. For Direct Market comics printed from 1973 onward, newsstand return loss is set to zero.",
    quiz: [
      {
        prompt: "Why did Phil Seuling's 1973 Direct Market agreement permanently increase comic book survival rates?",
        options: [
          "Publishers started printing every comic on archival museum paper",
          "Comic shops bought copies non-returnable, eliminating wholesale cover-ripping and pulping",
          "Newsstands banned all comic books in 1973",
        ],
        correctIndex: 1,
        explanation: "Non-returnable Direct Market terms meant unsold shop inventory was discounted or held rather than stripped and pulped by wholesalers.",
      },
      {
        prompt: "A 1963 Silver Age comic had a 300,000-copy print run. Roughly what share of those copies survived in any condition?",
        options: ["About 68%", "About 11%", "About 85%"],
        correctIndex: 1,
        explanation: "Silver Age (1956–1969) books suffered heavy newsstand cover-stripping and decades of household wear, leaving roughly 11.2% overall survival.",
      },
      {
        prompt: "What happened to unsold returnable newsstand comics at the end of each month?",
        options: [
          "Publishers stored them in climate-controlled vaults",
          "Shopkeepers stripped the top half of the cover for credit and pulped or discarded the rest",
          "They were automatically graded by CGC",
        ],
        correctIndex: 1,
        explanation: "Wholesale distributors credited retailers based on stripped cover mastheads, destroying the remaining comic bodies.",
      },
      {
        prompt: "Which era suffered the heaviest combined wartime paper-drive and household attrition?",
        options: ["Copper Age (1984–1991)", "Platinum & Golden Ages (pre-1946)", "Independent Era (2002–2016)"],
        correctIndex: 1,
        explanation: "Pre-1938 Platinum (~3.5%) and 1938–1945 Golden Age (~5.8%) books experienced the steepest historical attrition.",
      },
      {
        prompt: "Two copies of a 1978 Bronze Age key exist: one Newsstand, one Direct Market. Which has higher physical survival?",
        options: [
          "Direct Market, because non-returnable terms eliminated wholesale pulping",
          "Newsstand, because drugstores stored comics in Mylar",
          "Both have identical survival rates",
        ],
        correctIndex: 0,
        explanation: "Post-1972 Direct Market copies bypassed newsstand return destruction, nearly doubling Bronze Age survival (~45% vs. ~23.4%).",
      },
      {
        prompt: "Why is a comic's original print run misleading if used alone to judge rarity?",
        options: [
          "Because print runs never exceeded 10,000 copies",
          "Because print runs ignore wholesale pulping and decades of post-sale physical loss",
          "Because every printed copy was preserved equally",
        ],
        correctIndex: 1,
        explanation: "Original print runs only measure the starting line before return stripping and household attrition.",
      },
    ],
    prevSlug: null,
    prevTitle: null,
    nextSlug: "edition-channel-multipliers",
    nextTitle: "Module 2: Direct vs. Newsstand & Micro-Editions",
  },
  {
    slug: "edition-channel-multipliers",
    order: 2,
    track: "Physical Supply & Attrition Physics",
    level: 2,
    title: "Module 2: Direct vs. Newsstand & Micro-Editions",
    subtitle:
      "How a single comic issue splits into Direct Market, US Newsstand, Canadian Price Variants, Mark Jewelers inserts, and Whitman multi-packs.",
    estimatedMinutes: 12,
    labMode: "COMIC_BMAX",
    objectives: [
      "Understand why two copies of the same issue number and cover date can have 20× different physical scarcity.",
      "Recognize the five distribution channels tracked across Panel Profits.",
      "Spot edition mispricings where a rare variant trades at almost the same price as a common Direct copy.",
    ],
    sections: [
      {
        heading: "Unit 1: One Issue, Five Completely Different Supply Pools",
        paragraphs: [
          "When collectors look up a comic's print run, they usually see one big parent number—say, 250,000 copies. But publishers never shipped all 250,000 copies to the same place. Depending on the year, that print run was divided across five distinct retail pipelines.",
          "Specialty comic shops received Direct Market copies (with a Spider-Man head or barcode-free box). Grocery stores and pharmacies received US Newsstand copies. Canadian corner stores got Canadian Price Variants. U.S. military bases received Mark Jewelers inserts, and department stores sold Whitman bagged multi-packs.",
        ],
      },
      {
        heading: "Unit 2: Why Newsstands Took the Beating",
        paragraphs: [
          "Direct Market copies were handed carefully to collectors who owned Mylar bags and backing boards. Newsstand copies were jammed into wire spinner racks, thumbed through by kids buying candy, and exposed to fluorescent lights and supermarket humidity.",
          "As comic shops grew in the 1980s and 1990s, the newsstand share shrank from nearly 100% before 1973 down to roughly 2% after 2001. Today, finding a clean high-grade newsstand copy from the late 1980s or 1990s is far harder than finding its Direct Market twin.",
        ],
      },
      {
        heading: "Unit 3: Micro-Channels — CPV, Mark Jewelers & Whitman",
        paragraphs: [
          "Three niche channels hide some of the smallest physical floats in the hobby. Between 1982 and 1986, Canadian Price Variants accounted for roughly 4.9% of a print run. Whitman multi-packs represented about 2.5%, and Mark Jewelers military-base inserts accounted for roughly 1.5%.",
          "Because those copies went into rougher, non-collector environments—dorm rooms, barracks, and toy aisles—very few survived in pristine condition.",
        ],
      },
      {
        heading: "Unit 4: Spotting an Edition Mispricing",
        paragraphs: [
          "Markets are slow to reprice subtle physical differences. Often, a Direct Market CGC 9.8 sells for $500 while the Canadian Price Variant or Newsstand 9.8—which may have 10× fewer surviving high-grade candidates—trades for only $650.",
          "Whenever the scarcity gap between two editions is far wider than the price gap, patient collectors have a structural edge.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Auditing Edition Premiums",
        paragraphs: [
          "Before paying up for any variant, verify its exact distribution channel on the Supply Tear Sheet. Compare the surviving 9.8 pool of the Direct edition against the Newsstand, Canadian Price Variant, or Mark Jewelers edition—and check whether the market price premium actually reflects that physical scarcity.",
        ],
      },
    ],
    workedExample: {
      title: "Edition Mispricing Screener",
      detail:
        "Compare live Direct, Newsstand, CPV, and Mark Jewelers scarcity ratios against their actual 9.8 market premiums.",
      href: "/screeners",
    },
    underTheHood:
      "Under the Hood: Panel Profits allocates each parent print run using historical channel weights (4.9% for 1982–1986 Canadian Price Variants, 2.5% for Whitman, 1.5% for Mark Jewelers, and era-stepped newsstand shares from 100% pre-1973 down to 2% post-2001) and flags mispricings where the scarcity multiple exceeds the price multiple.",
    quiz: [
      {
        prompt: "Why does a 1990s Newsstand copy in CGC 9.8 usually have a much smaller surviving pool than its Direct Market twin?",
        options: [
          "Newsstand copies were printed with fewer pages",
          "Newsstand distribution was smaller, returnable, and far rougher on paper condition",
          "CGC refuses to grade Direct Market copies",
        ],
        correctIndex: 1,
        explanation: "By the 1990s, newsstands represented a shrinking slice of distribution and subjected copies to spinner racks and wholesale returns.",
      },
      {
        prompt: "Roughly what share of a 1982–1986 print run was allocated to Canadian Price Variants?",
        options: ["About 4.9%", "About 40%", "About 25%"],
        correctIndex: 0,
        explanation: "Canadian Price Variants accounted for roughly 4.9% of North American print runs during 1982–1986.",
      },
      {
        prompt: "Where were Mark Jewelers insert comics originally sold?",
        options: [
          "Luxury jewelry boutiques in New York",
          "U.S. military base PX exchanges and newsstands",
          "Direct Market specialty shops only",
        ],
        correctIndex: 1,
        explanation: "Mark Jewelers placed ad inserts in roughly 1.5% of print runs distributed to U.S. military bases.",
      },
      {
        prompt: "Why do Whitman three-pack comics suffer extra spine and corner wear?",
        options: [
          "They were printed on tissue paper",
          "Tightly shrink-wrapped polybags crushed spines and corners in toy aisles",
          "They were never given staples",
        ],
        correctIndex: 1,
        explanation: "Department-store multi-pack shrink-wrap and toy-aisle handling damaged spines before kids even opened the packs.",
      },
      {
        prompt: "When does an Edition Mispricing opportunity appear?",
        options: [
          "When a scarce variant has 10× fewer surviving 9.8s than Direct but trades at only a 1.3× price premium",
          "When the Direct edition costs 10× more than the rare variant",
          "When both editions have identical print runs",
        ],
        correctIndex: 0,
        explanation: "When physical scarcity vastly exceeds the market price multiple, the rarer edition is structurally underpriced.",
      },
      {
        prompt: "Roughly what share of post-2001 comic distribution still went to newsstands?",
        options: ["About 50%", "About 2%", "About 25%"],
        correctIndex: 1,
        explanation: "Late-era newsstand distribution collapsed to roughly 2% as supermarket and drugstore racks disappeared.",
      },
    ],
    prevSlug: "nine-era-physical-survival",
    prevTitle: "Module 1: Why Old Comics Vanish",
    nextSlug: "cgc-115-slot-census-matrix",
    nextTitle: "Module 3: Reading the 115-Slot CGC Census",
  },
  {
    slug: "cgc-115-slot-census-matrix",
    order: 3,
    track: "Physical Supply & Attrition Physics",
    level: 2,
    title: "Module 3: Reading the 115-Slot CGC Census",
    subtitle:
      "Separating Universal Blue labels from Signature Series, Restored, Qualified, and Conserved slabs—and estimating how many ungraded 9.8s are still out there.",
    estimatedMinutes: 13,
    labMode: "COMIC_BMAX",
    objectives: [
      "Read a full 23-grade by 5-label CGC census matrix without confusing label totals.",
      "Spot why empirical 9.8 grade yield beats generic era averages whenever enough copies have been graded.",
      "Estimate whether an issue's high-grade pool is tapped out or still has raw 9.8s waiting in collections.",
    ],
    sections: [
      {
        heading: "Unit 1: Why One 'Total Graded' Number Misleads Buyers",
        paragraphs: [
          "Many collectors glance at a census header, see '1,200 copies graded,' and assume the book is flooded. That single number lumps together five completely different collector worlds: unrestored Universal Blue labels, yellow Signature Series slabs, purple Restored labels, green Qualified labels (like missing coupons or Marvel Value Stamps), and Conserved copies.",
          "To price an unrestored Blue-label comic accurately, you have to strip out the other four labels and look across all 23 numerical grades from 10.0 down to 0.5.",
        ],
      },
      {
        heading: "Unit 2: What Grade Yield Tells You About Paper & Ink",
        paragraphs: [
          "Some comics are naturally easy to find in 9.8; others are condition nightmares. Full-bleed black covers from the 1980s, square-bound 1990s prestige formats, and thin 1970s newsprint show every tiny spine tick or handling crease.",
          "Once at least 20 Universal copies of an issue have been graded, the real-world share of submissions that earned a 9.8 tells the true story. If an issue has 200 Universal slabs and only 18 of them are 9.8s, its 9% yield warns you immediately that clean copies are much tougher than average.",
        ],
      },
      {
        heading: "Unit 3: Tapped Out vs. Untapped Raw Pools",
        paragraphs: [
          "Every comic has a theoretical ceiling of high-grade survivors—how many copies likely survived in 9.8 shape based on its print run, era, and grade yield. Comparing that ceiling against the number of 9.8 slabs already sitting in CGC cases reveals pool saturation.",
          "If a 1968 Silver Age key has already seen most of its likely 9.8 survivors encapsulated, future census growth will crawl. If a 1991 copper book has tens of thousands of likely 9.8s still sitting raw in longboxes, any price spike will trigger a wave of fresh submissions.",
        ],
      },
      {
        heading: "Unit 4: Respecting Missing Data Instead of Guessing",
        paragraphs: [
          "Sometimes a public census summary gives a label total—say, 14 Restored copies—without publishing the exact grade-by-grade breakdown. Rather than inventing zeros or guessing which grades those 14 copies earned, disciplined analysts leave unrecorded cells blank so no downstream valuation is polluted.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Reading the 115-Slot Matrix",
        paragraphs: [
          "When you open the 115-Slot CGC Census Matrix on any Supply Tear Sheet, scan the Universal Blue column first, check the 9.8 vs. 9.6 ratio, and compare existing 9.8 slabs against the theoretical 9.8 pool to gauge whether new submissions can easily dilute the market.",
        ],
      },
    ],
    workedExample: {
      title: "115-Slot CGC Census Matrix in Action",
      detail:
        "Inspect live Universal, Signature, Restored, Qualified, and Conserved counts across all 23 grades on any Supply Tear Sheet.",
      href: "/comics/2428153#supply-tear-sheet",
    },
    underTheHood:
      "Under the Hood: Panel Profits stores 23 numerical grades across 5 label categories (115 slots per issue). When at least 20 Universal copies are graded, empirical 9.8 yield replaces the era baseline; ungraded latent 9.8 supply is estimated by subtracting existing 9.8 slabs from the theoretical 9.8 pool.",
    quiz: [
      {
        prompt: "When at least 20 Universal copies of an issue have been graded by CGC, what is the best guide to its true 9.8 difficulty?",
        options: [
          "The overall average for that decade",
          "The issue's own empirical share of Universal slabs that graded 9.8",
          "The total number of Restored copies",
        ],
        correctIndex: 1,
        explanation: "Once 20+ Universal copies are graded, an issue's real submission results capture black-cover, binding, and paper-stock sensitivity far better than a broad era average.",
      },
      {
        prompt: "Why does Panel Profits separate Universal Blue labels from Qualified, Restored, Signature, and Conserved slabs?",
        options: [
          "Because each label represents a distinct market and restoration status with different buyer demand",
          "Because Universal Blue slabs are always 10.0",
          "Because Signature Series slabs have no census count",
        ],
        correctIndex: 0,
        explanation: "Lumping restored, clipped-coupon (Qualified), and signed copies into one number hides true unrestored scarcity.",
      },
      {
        prompt: "What does a green Qualified CGC label commonly indicate on a 1970s Marvel comic?",
        options: [
          "A pristine white-page pedigree",
          "A missing Marvel Value Stamp or coupon clip on an otherwise clean copy",
          "A signed creator copy",
        ],
        correctIndex: 1,
        explanation: "Missing Marvel Value Stamps or clipped coupons trigger green Qualified labels.",
      },
      {
        prompt: "If a 1991 copper key has 500 CGC 9.8 slabs out of 30,000 theoretical 9.8 survivors, what is its dilution risk?",
        options: [
          "High—a price rally can pull thousands of raw 9.8 candidates into grading",
          "Zero—no more 9.8s can exist",
          "Negative—9.8 slabs will disappear",
        ],
        correctIndex: 0,
        explanation: "Low pool saturation in a high-survival era means plenty of ungraded raw 9.8s can be submitted during a price spike.",
      },
      {
        prompt: "How should unrecorded non-Universal grade breakdowns be stored in the 115-slot matrix?",
        options: [
          "Filled in as zeros",
          "Preserved as null/blank rather than fabricated",
          "Copied from the Universal column",
        ],
        correctIndex: 1,
        explanation: "Leaving unrecorded cells blank prevents fabricated zeros from distorting census analytics.",
      },
      {
        prompt: "Why do full-bleed black covers often show much lower 9.8 yields than white covers?",
        options: [
          "Black ink shows every tiny spine tick, fingerprint, and corner rub",
          "Graders dislike black artwork",
          "Black covers were never bagged",
        ],
        correctIndex: 0,
        explanation: "Dark ink highlights minor color-breaking creases and handling wear under grading lights.",
      },
    ],
    prevSlug: "edition-channel-multipliers",
    prevTitle: "Module 2: Direct vs. Newsstand & Micro-Editions",
    nextSlug: "conditional-ev-grading-bmax",
    nextTitle: "Module 4: Smart Raw Buying & Grading Math",
  },
  {
    slug: "conditional-ev-grading-bmax",
    order: 4,
    track: "Physical Supply & Attrition Physics",
    level: 3,
    title: "Module 4: Smart Raw Buying & Grading Math",
    subtitle:
      "Why subtracting grading fees from a 9.8 price is a sucker's bet—and how to set a disciplined raw walk-away ceiling.",
    estimatedMinutes: 14,
    labMode: "COMIC_BMAX",
    objectives: [
      "Avoid the classic raw-buyer trap of assuming every clean comic comes back a 9.8.",
      "Weight expected slab value across 9.8, 9.6, 9.4, and 9.2 outcomes.",
      "Apply a disciplined 50% safety-margin ceiling when digging through convention bins.",
    ],
    sections: [
      {
        heading: "Unit 1: The Beginner's Subtraction Trap",
        paragraphs: [
          "Here is the fastest way to lose money at a comic show: you spot a raw comic in a dealer's box for $60, pull up your phone, see that a CGC 9.8 sells for $250, subtract $45 for grading, and celebrate a '$145 profit' before you even get to the register.",
          "In real life, grading is never a guaranteed 9.8. A microscopic spine tick under the grader's lamp, a faint back-cover corner crease, or slight printer's wear drops that book to a 9.6 or 9.4—where it might only sell for $75 or $90. After paying $60 for the book and $45 for grading and shipping, you just locked in a loss.",
        ],
      },
      {
        heading: "Unit 2: Thinking in Near-Mint+ Probabilities",
        paragraphs: [
          "Professional submitters never bet on a single best-case grade. Instead, they look at how clean copies of that exact issue actually grade across the four Near-Mint+ tiers: 9.8, 9.6, 9.4, and 9.2.",
          "If census history shows that 30% of Near-Mint+ copies hit 9.8, 45% land at 9.6, and 25% land at 9.4 or 9.2, your true expected slab value is the blended average of those outcomes—not the 9.8 jackpot.",
        ],
      },
      {
        heading: "Unit 3: The Show & Bin Walk-Away Ceiling",
        paragraphs: [
          "When you are standing over a $20 bin at a Sunday convention, you don't have time to run a spreadsheet on every book. You need a fast, unforgiving rule of thumb that protects you from overpaying.",
          "A battle-tested dealer rule is simple: never pay more than half of the verified CGC 9.8 price minus your $45 grading and shipping cost. If a 9.8 sells for $200, half is $100, minus $45 leaves $55 as your hard walk-away ceiling. Above $55, you pass and move to the next box.",
        ],
      },
      {
        heading: "Unit 4: When to Submit vs. Sell Raw",
        paragraphs: [
          "Grading only makes sense when the spread between a raw copy and a realistic 9.6/9.8 outcome comfortably clears grading fees, shipping, insurance, and the months your capital sits tied up at the grading company. On low-dollar modern books where a 9.8 brings $45, selling crisp raw copies directly to collectors often beats paying $45 to plastic-wrap them.",
        ],
      },
      {
        heading: "Unit 5: Field Playbook — Running the EV Simulator Before You Bid",
        paragraphs: [
          "Before buying a raw key at a show or online auction, plug the seller's asking price and your grading cost into the EV Simulator on the Supply Tear Sheet. If expected net profit is negative or razor-thin under realistic 9.6/9.4 probabilities, walk away—there is always another box.",
        ],
      },
    ],
    workedExample: {
      title: "Live Grading Arbitrage Screener",
      detail:
        "Inspect real issues where verified raw prices sit safely below their walk-away ceiling relative to 9.8 clearing prices.",
      href: "/screeners",
    },
    underTheHood:
      "Under the Hood: Panel Profits' Grading EV Simulator weights verified prices across 9.8, 9.6, 9.4, and 9.2 by their empirical Near-Mint+ census shares, while Show & Bin Radar flags raw opportunities using the ceiling: (50% of verified 9.8 price) minus $45 grading cost.",
    quiz: [
      {
        prompt: "Using the 50% safety-margin rule with a $45 grading fee, what is your maximum safe raw buy price for a comic whose verified CGC 9.8 sells for $240?",
        options: ["$195", "$120", "$75"],
        correctIndex: 2,
        explanation: "Half of $240 is $120; subtracting the $45 grading and shipping fee leaves a $75 walk-away ceiling.",
      },
      {
        prompt: "Why is subtracting $45 from the CGC 9.8 price a dangerous way to evaluate a raw comic?",
        options: [
          "Because CGC fees are actually $500",
          "Because clean raw books frequently grade 9.6 or 9.4, where market value can be half or less of 9.8",
          "Because raw comics always grade 10.0",
        ],
        correctIndex: 1,
        explanation: "Assuming a guaranteed 9.8 ignores condition variance and turns slight downgrades into immediate losses.",
      },
      {
        prompt: "Which four grades does Panel Profits' Near-Mint+ EV Simulator weight?",
        options: ["10.0, 9.9, 9.8, 9.6", "9.8, 9.6, 9.4, and 9.2", "8.0, 7.0, 6.0, 5.0"],
        correctIndex: 1,
        explanation: "Near-Mint+ conditional weighting models realistic outcomes across 9.8, 9.6, 9.4, and 9.2.",
      },
      {
        prompt: "A modern variant sells for $50 in CGC 9.8. Should you pay $20 raw to submit it at a $45 grading fee?",
        options: [
          "Yes, guaranteed profit",
          "No—total cost ($65) already exceeds the 9.8 ceiling ($50)",
          "Only if it is polybagged",
        ],
        correctIndex: 1,
        explanation: "Even a 9.8 outcome loses money when raw cost plus grading fee exceeds the 9.8 market price.",
      },
      {
        prompt: "What hidden cost besides the grading fee reduces real-world grading ROI?",
        options: [
          "Two-way insured shipping, pressing, and months of tied-up capital",
          "Printing a new barcode",
          "Paying distributor return fees",
        ],
        correctIndex: 0,
        explanation: "Shipping, insurance, pressing, and turnaround time all eat into net grading spread.",
      },
      {
        prompt: "What should you do when a convention dealer asks $95 for a raw copy whose 50%-safety walk-away ceiling is $75?",
        options: [
          "Buy it anyway and hope for a 9.9",
          "Pass disciplined and move to the next box",
          "Assume the 9.8 price will triple next week",
        ],
        correctIndex: 1,
        explanation: "Sticking to your walk-away ceiling protects you from overpaying for ungraded variance.",
      },
    ],
    prevSlug: "cgc-115-slot-census-matrix",
    prevTitle: "Module 3: Reading the 115-Slot CGC Census",
    nextSlug: "golden-atomic-age-attrition",
    nextTitle: "Module 7: Golden & Atomic Age Attrition",
  },
];
