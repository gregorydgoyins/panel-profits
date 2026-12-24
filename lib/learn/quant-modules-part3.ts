import type { LearnLesson } from "./curriculum";

export const QUANT_MODULES_PART3: LearnLesson[] = [
  {
    slug: "portfolio-scarcity-scoring",
    order: 5,
    track: "Exchange Microstructure & Risk",
    level: 4,
    title: "Module 5: Portfolio Scarcity & Capital Allocation",
    subtitle:
      "Auditing a personal comic collection for true physical scarcity—and why grading-tier discipline protects your net worth.",
    estimatedMinutes: 12,
    labMode: "WEALTH_AFTER_TAX",
    objectives: [
      "Measure how scarce your personal holdings really are relative to surviving 9.8 supply.",
      "Avoid the single biggest portfolio accounting error: valuing raw or 8.0 copies at 9.8 prices.",
      "Balance ultra-scarce vintage anchors with liquid modern holdings.",
    ],
    sections: [
      {
        heading: "Unit 1: Count Is Not Scarcity",
        paragraphs: [
          "A collector with 500 comics in five longboxes can feel diversified—until an audit reveals that 480 of those issues come from million-copy 1990s runs with tens of thousands of surviving 9.8 candidates.",
          "True portfolio strength depends on how much of your capital sits in genuinely tight physical supply versus replaceable overprinted stock.",
        ],
      },
      {
        heading: "Unit 2: The Golden Rule of Grade Integrity",
        paragraphs: [
          "The most common way collectors fool themselves is by looking up the CGC 9.8 price for a comic they own raw or in CGC 8.0, and penciling that number into their spreadsheet.",
          "On Panel Profits, a non-9.8 holding never receives a 9.8 valuation, and an issue with no verified completed sales stays explicitly unpriced. Honest accounting is the foundation of smart capital allocation.",
        ],
      },
      {
        heading: "Unit 3: Comparing Scarcity Across Eras",
        paragraphs: [
          "A Golden Age key with 4 surviving 9.8s and a Modern key with 4,000 surviving 9.8s operate on completely different scales. Comparing them fairly requires scaling surviving supply logarithmically so both tight-float vintage anchors and high-velocity modern keys can be ranked side by side.",
        ],
      },
      {
        heading: "Unit 4: Running a Collection Stress Check",
        paragraphs: [
          "Once you audit your collection, look at concentration: what share of your value sits in Modern high-pool books where a market pullback triggers waves of new slab submissions, versus Silver, Bronze, or scarce micro-edition keys?",
        ],
      },
    ],
    workedExample: {
      title: "Personal Portfolio Scarcity Audit",
      detail:
        "Run your held collection or watchlist through the live Portfolio Scarcity Audit tool.",
      href: "/portfolio-audit",
    },
    underTheHood:
      "Under the Hood: Panel Profits scores portfolio holdings on a 0–100 log-scaled scarcity index derived from surviving edition 9.8 pools, while strictly isolating valuations by exact edition and grade.",
    quiz: [
      {
        prompt: "If you own an Amazing Spider-Man #300 in CGC 8.5, how should your portfolio ledger value it?",
        options: [
          "At the verified CGC 9.8 price minus a flat 10%",
          "At verified CGC 8.5 completed sales—never substituting a 9.8 valuation",
          "At the highest eBay asking price",
        ],
        correctIndex: 1,
        explanation: "Non-9.8 holdings must only be valued against verified completed transactions for that exact grade and edition.",
      },
    ],
    prevSlug: "cpv-and-specialty-inserts",
    prevTitle: "Module 10: CPVs & Specialty Inserts",
    nextSlug: "comic-equities-and-derivatives",
    nextTitle: "Module 6: Comic Equities, Indices & Derivatives",
  },
  {
    slug: "comic-equities-and-derivatives",
    order: 6,
    track: "Exchange Microstructure & Risk",
    level: 5,
    title: "Module 6: Comic Equities, Indices & Derivatives",
    subtitle:
      "How constitutional index seats (CE70, PPIX 100), news catalyst volatility, and 30-day option chains price comic market risk.",
    estimatedMinutes: 14,
    labMode: "CFA_TVM_NPV",
    objectives: [
      "Understand how CE70 and PPIX 100 track blue-chip comic performance without single-issue noise.",
      "See how movie announcements, trailer drops, and box-office releases move option volatility.",
      "Read market liquidity regimes from Open to Locked.",
    ],
    sections: [
      {
        heading: "Unit 1: Benchmark Baskets — CE70 & PPIX 100",
        paragraphs: [
          "Individual comic issues can go weeks without a public auction sale. Benchmark indices solve that problem by tracking baskets of the most liquid, historically significant comics on the exchange—led by the 70 constitutional seats of CE70 and the 100-instrument PPIX 100.",
          "Each constituent seat ties directly back to its underlying physical census and verified sales ledger.",
        ],
      },
      {
        heading: "Unit 2: Catalyst Volatility — Trailers, Castings & Box Office",
        paragraphs: [
          "Unlike corporate stocks that report earnings every quarter, comic equities reprice around cultural catalysts: studio casting leaks, San Diego Comic-Con trailers, and opening-weekend box office.",
          "When a major news shock hits a character, implied volatility expands sharply—pushing 30-day call and put option premiums higher until the event resolves.",
        ],
      },
      {
        heading: "Unit 3: Forward Carry & Time Value",
        paragraphs: [
          "Holding physical slabs costs money: insurance, climate-controlled storage, and tied-up cash. Forward curves (3-month, 6-month, 12-month) reflect that cost of carry alongside expected catalyst momentum.",
        ],
      },
      {
        heading: "Unit 4: Liquidity Regimes on the Floor",
        paragraphs: [
          "Not every trading session is calm. Panel Profits monitors live order-book depth and stress indicators across four liquidity states—Open, Thin, Stressed, and Locked—so traders see immediately when spreads are widening.",
        ],
      },
    ],
    workedExample: {
      title: "CE70 Sovereign Index Dossier",
      detail:
        "Inspect live index levels, constitutional seats, and lead constituent supply tear sheets on the Equities Floor.",
      href: "/equity/CE70",
    },
    underTheHood:
      "Under the Hood: Panel Profits prices 30-day equity option chains using Black-Scholes-style volatility adjusted for live news pressure, and tracks cross-era blue-chip strength via log-weighted price and transaction counts.",
    quiz: [
      {
        prompt: "Which benchmark tracks 70 constitutional blue-chip comic equity seats on Panel Profits?",
        options: ["PPIX 100", "CE70", "GC-CPI"],
        correctIndex: 1,
        explanation: "CE70 is the 70-seat Sovereign Comic Equity benchmark.",
      },
    ],
    prevSlug: "portfolio-scarcity-scoring",
    prevTitle: "Module 5: Portfolio Scarcity & Capital Allocation",
    nextSlug: "thin-market-microstructure",
    nextTitle: "Module 11: Thin-Market Microstructure & Custody",
  },
  {
    slug: "thin-market-microstructure",
    order: 11,
    track: "Exchange Microstructure & Risk",
    level: 4,
    title: "Module 11: Thin-Market Microstructure & Custody",
    subtitle:
      "Why third-party grading solved the 'used-car problem' in comics—and why slabbed copies trade tighter than raw books.",
    estimatedMinutes: 13,
    labMode: "FINRA_BOND_PARITY",
    objectives: [
      "Understand how CGC/CBCS grading solves asymmetric information in collectible sales.",
      "Compare bid-ask spreads on assayed slabs versus raw ungraded copies.",
      "Distinguish verified completed clearing prices from optimistic dealer asking prices.",
    ],
    sections: [
      {
        heading: "Unit 1: The Used-Car Problem in Raw Comics",
        paragraphs: [
          "In 1970, economist George Akerlof explained why used cars sell at a steep discount: the seller knows if the transmission is failing, and the buyer doesn't. Raw comic books have the exact same problem.",
          "Without independent inspection, an online buyer cannot tell if a raw comic has a hidden color-touch marker dot, a trimmed edge, or a faint crease that only shows under angled light. So buyers protect themselves by bidding low—which drives genuine high-grade sellers away.",
        ],
      },
      {
        heading: "Unit 2: Grading as Standardized Assaying",
        paragraphs: [
          "Third-party encapsulation (CGC and CBCS) transformed comics from a blind raw market into an assayed asset class. An independent grader checks page count, restoration, and defects, then seals the book in a tamper-evident holder with a verifiable certification number.",
          "Once both buyer and seller trust the grade, bid-ask spreads tighten dramatically and major auction houses can clear six-figure books sight unseen.",
        ],
      },
      {
        heading: "Unit 3: Completed Sales vs. Wishful Asking Prices",
        paragraphs: [
          "In thin collectible markets, anyone can list a $100 comic online for $1,500 and leave it there for two years. Asking prices tell you what a seller wishes for—not what the market cleared.",
          "Panel Profits separates verified completed auction and marketplace realizations from active listings so thin-book outliers never distort fair value.",
        ],
      },
      {
        heading: "Unit 4: Reading Order-Book Depth",
        paragraphs: [
          "Before sizing a position, check how many verified sales actually occurred over the past twelve months. A book that trades forty times a year is liquid; a book that trades once every three years requires wide patience.",
        ],
      },
    ],
    workedExample: {
      title: "Sovereign Equities & Verified Sales",
      detail:
        "Inspect live bid-ask liquidity and verified auction realizations on the Equities Floor.",
      href: "/equities",
    },
    underTheHood:
      "Under the Hood: Panel Profits measures market depth using 12-month verified completed transaction velocity and keeps raw, 9.8, and intermediate grade price ladders strictly separated.",
    quiz: [
      {
        prompt: "How did third-party comic grading (CGC/CBCS) reduce buyer discounts on high-grade comics?",
        options: [
          "By guaranteeing prices will rise every year",
          "By independently verifying restoration status and grade so buyers don't have to guess",
          "By banning raw comic sales",
        ],
        correctIndex: 1,
        explanation: "Independent assaying removes information asymmetry between buyer and seller, tightening spreads and boosting liquidity.",
      },
    ],
    prevSlug: "comic-equities-and-derivatives",
    prevTitle: "Module 6: Comic Equities, Indices & Derivatives",
    nextSlug: "epistemic-provenance-audit",
    nextTitle: "Module 12: Honest Data & Provenance Auditing",
  },
  {
    slug: "epistemic-provenance-audit",
    order: 12,
    track: "Exchange Microstructure & Risk",
    level: 5,
    title: "Module 12: Honest Data & Provenance Auditing",
    subtitle:
      "How Panel Profits labels Reported vs. Derived vs. Modeled numbers—and why leaving gaps blank beats inventing fake data.",
    estimatedMinutes: 13,
    labMode: "RISK_VAR_SHARPE",
    objectives: [
      "Distinguish Reported primary print runs from Derived estimates and Modeled era baselines.",
      "Understand why missing prices and unrecorded census breakdowns must stay blank rather than guessed.",
      "See how cryptographic manifest checks protect all 341,596 supply rows from silent corruption.",
    ],
    sections: [
      {
        heading: "Unit 1: Not All Numbers Are Created Equal",
        paragraphs: [
          "When you see a print-run figure in a database, your first question should always be: how do we know that? For many Golden, Silver, and Bronze comics, publishers filed sworn Statement of Ownership circulation numbers with the U.S. Postal Service once a year.",
          "Those cited figures are Reported. When we estimate an adjacent month between two known statements, that figure is Derived. When no publisher record exists and we rely on historical era baselines, it is honestly labeled Modeled.",
        ],
      },
      {
        heading: "Unit 2: Why Missing Prices Stay Unpriced",
        paragraphs: [
          "Most price guides hate blank cells, so they fill in gaps using automatic multipliers—multiplying a $50 raw sale by a fixed ratio to print a fake $400 price for a 9.4 slab that has never actually sold.",
          "Panel Profits bans that practice completely. If an issue or grade has no verified completed sales, it stays explicitly unpriced.",
        ],
      },
      {
        heading: "Unit 3: Preserving Unknown Census Breakdowns",
        paragraphs: [
          "The same discipline applies to the 12.78 million cells in our CGC census matrix. When a public summary reports a total count for Restored or Signature copies without breaking it down by grade, every unrecorded cell remains null rather than being faked as zero.",
        ],
      },
      {
        heading: "Unit 4: Cryptographic Integrity Across 341,596 Issues",
        paragraphs: [
          "Every batch of physical supply and census data loaded into our Supabase warehouse is verified row-by-row with SHA-256 checksums and tracked in an immutable import manifest—ensuring what you see on screen matches the audited source dataset.",
        ],
      },
    ],
    workedExample: {
      title: "Live Warehouse Provenance & Analytics",
      detail:
        "Inspect live canonical, v5 supply, and CGC 115-slot coverage counts on the Analytics desk.",
      href: "/analytics",
    },
    underTheHood:
      "Under the Hood: Every v5 supply row carries an explicit print_run_status tag (REPORTED, DERIVED, MODELED, or UNAVAILABLE) and a 64-character SHA-256 hash verified against panel_profits_import_manifests_v5.",
    quiz: [
      {
        prompt: "If a comic grade has zero verified completed sales, how should an honest valuation system display it?",
        options: [
          "Estimate it by multiplying the raw price by 5×",
          "Leave it explicitly unpriced rather than inventing a synthetic number",
          "Copy the 9.8 price from a different series",
        ],
        correctIndex: 1,
        explanation: "Panel Profits' Zero Synthetic Data Covenant requires missing prices to remain unpriced rather than fabricated.",
      },
    ],
    prevSlug: "thin-market-microstructure",
    prevTitle: "Module 11: Thin-Market Microstructure & Custody",
    nextSlug: null,
    nextTitle: null,
  },
];
