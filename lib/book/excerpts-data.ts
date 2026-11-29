export interface RenderedTextbookPage {
  src: string;
  pageNumber: number;
  label: string;
}

export interface BookExcerpt {
  id: string;
  bookId: "book-one" | "book-two";
  volume: string;
  chapter: string;
  title: string;
  subtitle: string;
  topic: string;
  summary: string;
  quote: string;
  wordCount: string;
  pagesInTextbook: string;
  readTime: string;
  renderedPageImages: RenderedTextbookPage[];
}

export interface BookTwoChapterSpec {
  code: string;
  title: string;
  subtitle: string;
  metrics: string;
  summary: string;
}

// Five official free sample chapters from Book One:
// Panel Profits: The Architecture of Sequential Art Equities (by Gregory D. Goyins).
export const BOOK_EXCERPTS: BookExcerpt[] = [
  {
    id: "chapter-01-the-room-test",
    bookId: "book-one",
    volume: "BOOK ONE • PART I",
    chapter: "Chapter 1",
    title: "The Room Test & The 20-Lens BDAI Standard",
    subtitle: "Autographic vs. Allographic Art, Author's Marginalia & Three-Tier Score Discipline",
    topic: "VALUATION ARCHITECTURE & APPRAISAL SCIENCE",
    summary:
      "A 3-page sample from the final publication edition of Chapter 1: Gregory D. Goyins introduces The Room Test, shares personal marginalia on owning Kirby and Ditko keys on modest means, and establishes why twenty coequal metrics prevent market hype from posing as institutional value.",
    quote:
      "The Room Test exists so that the claim 'investment-grade' means the same thing in a bull market as in a bear market, and the same thing for a fan as for a skeptic.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 5–6 (of 197 pp.)",
    readTime: "7 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch01-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 1 • Page 1 — Title Plate: The Room Test",
      },
      {
        src: "/book-pages/ch01-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 1 • Page 5 — Marginalia 1.1 (Owning the Masters) & Nelson Goodman's Distinction",
      },
      {
        src: "/book-pages/ch01-new/page_06.jpg",
        pageNumber: 6,
        label: "Chapter 1 • Page 6 — Sidenote 1.2: How a BDAI Metric Is Scored (0.0–10.0)",
      },
    ],
  },
  {
    id: "chapter-05-the-secular-temple",
    bookId: "book-one",
    volume: "BOOK ONE • PART II",
    chapter: "Chapter 5",
    title: "The Secular Temple & Trust Infrastructure",
    subtitle: "Six-Market Maturation Timeline (1886–2026), Numismatics & Encapsulation",
    topic: "INSTITUTIONAL CUSTODY & GRADING HISTORY",
    summary:
      "A 3-page sample from the final publication edition of Chapter 5: how collectible markets across stamps, gems, coins, rare books, sports cards, and comics compress a century of trust infrastructure—grading scales, third-party authentication, and vault custody—into verifiable asset rails.",
    quote:
      "A museum is a secular temple. A national archive is a secular temple. A sealed vault of graded comic books, audited and insured and cross-referenced against a public ledger, is a secular temple too.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 5–6 (of 100 pp.)",
    readTime: "7 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch05-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 5 • Page 1 — Title Plate: The Secular Temple",
      },
      {
        src: "/book-pages/ch05-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 5 • Page 5 — Figure 5.1: Institutional Convergence Across Six Collectible Categories (1886–2026)",
      },
      {
        src: "/book-pages/ch05-new/page_06.jpg",
        pageNumber: 6,
        label: "Chapter 5 • Page 6 — Numismatic Precedent & The Sheldon 70-Point Scale",
      },
    ],
  },
  {
    id: "chapter-10-the-twenty-five-firms",
    bookId: "book-one",
    volume: "BOOK ONE • PART III",
    chapter: "Chapter 10",
    title: "The Twenty-Five Firms & Five Areas of Excellence",
    subtitle: "$816B Simulated AUM, 250 Named Executives & 50 Real-World Credentials",
    topic: "INSTITUTIONAL ARCHITECTURE & LICENSING",
    summary:
      "A 3-page sample from the final publication edition of Chapter 10: why Panel Profits models twenty-five autonomous financial firms across Investment/Global, Mid-Tier, Retail, Boutique, and Specialty desks—anchored to real FINRA, CFA, CFP, FRM, PRM, CAIA, and IWI CIMA licensing standards.",
    quote:
      "Every intermediary in the Panel Profits universe is a legally structured financial firm—a corporate broker-dealer, institutional asset manager, custodian, or advisory partnership governed by regulated broker rosters.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 4–5 (of 112 pp.)",
    readTime: "8 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch10-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 10 • Page 1 — Title Plate: The Twenty-Five Firms",
      },
      {
        src: "/book-pages/ch10-new/page_04.jpg",
        pageNumber: 4,
        label: "Chapter 10 • Page 4 — Purpose of the Twenty-Five Firms & Institutional Taxonomy Rule",
      },
      {
        src: "/book-pages/ch10-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 10 • Page 5 — Principle 10.1: Five Areas of Financial Excellence",
      },
    ],
  },
  {
    id: "chapter-18-picasso-duchamp-magritte",
    bookId: "book-one",
    volume: "BOOK ONE • FINE ART × COMICS",
    chapter: "Chapter 18",
    title: "The Name as Currency: Picasso, Duchamp & Magritte",
    subtitle: "Cubist Newsprint, The $115 Tzanck Dentist Check, Readymades & Ceci n'est pas une pipe",
    topic: "CHRONOLOGICAL FINE-ART CROSSOVER (CH. 18–23)",
    summary:
      "Opening the six-chapter Fine-Art × Comics progression (Picasso → Duchamp → Magritte → Dalí → Lichtenstein → Warhol → Max/Haring → Banksy/Gift Shop): how Picasso's Sunday comic supplements, Duchamp's hand-drawn dentist check, and Magritte's 1929 Brussels visual essays built the modern valuation grammar of sequential art.",
    quote:
      "Before a gallery collector ever paid nine figures for a Pop canvas derived from a ten-cent comic panel, Picasso, Duchamp, and Magritte proved that context, signature, and institutional custody—not raw pigment or pulp—govern valuation.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 5–6 (of 150 pp.)",
    readTime: "8 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch18-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 18 • Page 1 — Title Plate: The Name as Currency (Picasso, Duchamp, Magritte)",
      },
      {
        src: "/book-pages/ch18-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 18 • Page 5 — §18.1 Picasso in Montmartre, Katzenjammer Kids Supplements & Newsprint Collage",
      },
      {
        src: "/book-pages/ch18-new/page_06.jpg",
        pageNumber: 6,
        label: "Chapter 18 • Page 6 — Sequential Etching Grids, Vollard Editions & Catalogue Raisonné Governance",
      },
    ],
  },
  {
    id: "chapter-23-banksy-action-comics-gift-shop",
    bookId: "book-one",
    volume: "BOOK ONE • FINE ART × COMICS",
    chapter: "Chapter 23",
    title: "This Is Not the Pipe: Banksy, Action Comics #1 ($15M) & The Gift Shop",
    subtitle: "Shoreditch Stencils, Love is in the Bin (£18.58M), Celebrity Provenance & Mr. Brainwash",
    topic: "PROVENANCE MULTIPLIERS & INSTITUTIONAL CRITIQUE",
    summary:
      "Closing Book One's chronological fine-art arc: from Arthur Danto's Artworld and Banksy's Shoreditch stencils to Gregory D. Goyins's Magritte reading of the 2018 Sotheby's shredding, Nicolas Cage's stolen-and-recovered Action Comics #1 CGC 9.0 reaching $15,000,000 in January 2026, Pest Control vs. CGC, and Exit Through the Gift Shop.",
    quote:
      "What captures live cultural shock permanently in the digital age is the physical record of what was done to the reproduction in real time: the act, not the image, is the pipe.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "pp. 1, 5, 23 (of 151 pp.)",
    readTime: "8 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch23-new/page_01.jpg",
        pageNumber: 1,
        label: "Chapter 23 • Page 1 — Title Plate: This Is Not the Pipe (Banksy, Action Comics #1 & Exit Through the Gift Shop)",
      },
      {
        src: "/book-pages/ch23-new/page_05.jpg",
        pageNumber: 5,
        label: "Chapter 23 • Page 5 — §23.1 Arthur Danto's Artworld & Visually Identical Collectibles",
      },
      {
        src: "/book-pages/ch23-new/page_23.jpg",
        pageNumber: 23,
        label: "Chapter 23 • Page 23 — §23.8 The Anonymity–IP Paradox & Gross Domestic Product (Croydon, 2019)",
      },
    ],
  },
  {
    id: "chapter-24-comics-to-comics-final-assertion",
    bookId: "book-one",
    volume: "BOOK ONE • 200-PAGE CAPSTONE CONCLUSION",
    chapter: "Chapter 24",
    title: "Comics to Comics: Autonomous Valuation, Five-Pillar Final Assertion & Bridge to Book Two",
    subtitle: "Six Native Medium Laws, All 70 Settled CE70 Seats + 98 PPiX 100 Warhorses (168 Covers) & Book Two Handoff",
    topic: "AUTONOMOUS COMICS-TO-COMICS VALUATION & CAPSTONE",
    summary:
      "A 4-page sample from the monumental 200-page Capstone Conclusion of Book One: stepping out of the museum gift shop back onto native comic-rack soil to prove how comics price other comics (origin vs. solo #1, full debut vs. cameo, ASM #121/#122 dark-cover inversions, Newsstand vs. Direct barcode spreads), delivering the Five-Pillar Final Assertion across 144 single-page dossiers and 168 unique covers, and handing the baton into Book Two.",
    quote:
      "External comparisons prove legitimacy; internal comparisons prove a market. Once you understand how one comic book prices another comic book on its own native soil, sequential art stands on its own two feet.",
    wordCount: "4-Page Free Sample",
    pagesInTextbook: "pp. 1, 4, 8, 180 (of 200 pp.)",
    readTime: "10 min read",
    renderedPageImages: [
      {
        src: "/book-pages/ch24-new/page_001.jpg",
        pageNumber: 1,
        label: "Chapter 24 • Page 1 — Capstone Title Plate: Comics to Comics, Five-Pillar Final Assertion & Bridge to Book Two",
      },
      {
        src: "/book-pages/ch24-new/page_004.jpg",
        pageNumber: 4,
        label: "Chapter 24 • Page 4 — §24.1 Stepping Out of the Museum Gift Shop, ASM #194 (#1 Velocity) & Simulation Scope",
      },
      {
        src: "/book-pages/ch24-new/page_008.jpg",
        pageNumber: 8,
        label: "Chapter 24 • Page 8 — §24.3 Spider-Man 60-Year Valuation Ladder, Iron Fist #14 Sabretooth Crossover & Liquid Prose",
      },
      {
        src: "/book-pages/ch24-new/page_180.jpg",
        pageNumber: 180,
        label: "Chapter 24 • Page 180 — Cohort K Dossier 24.128: Daredevil [Newsstand] #168 (1st Elektra) vs. #181 Death Ratio",
      },
    ],
  },
];

// Official free sample chapters from Book Two:
// Panel Profits: Book Two — The Architecture of a Persistent Financial Civilization (by Gregory D. Goyins).
export const BOOK_TWO_EXCERPTS: BookExcerpt[] = [
  {
    id: "book2-prologue-cultural-equity-mesh",
    bookId: "book-two",
    volume: "BOOK TWO • MONUMENTAL PROLOGUE",
    chapter: "Prologue (§P.1–§P.15)",
    title: "The Emergence of Cultural Equity & The Two-Rail Valuation Mesh",
    subtitle: "Three-World Separation, $15M Headline Bias, CE70 + PPiX 100 + Composite & 3.2M Equities → 65 Asset Surfaces",
    topic: "REAL-WORLD COROLLARIES, BENCHMARKS & SECOND-RAIL MESH",
    summary:
      "A 4-page sample from the 40-page Prologue of Book Two: Gregory D. Goyins sets the complete analytical foundation separating observed saleroom facts ($15M Action Comics #1) from Wall Street corollaries (~1M municipal bonds, first-principles Black–Scholes, harmonic-mean Dollar-Cost Averaging, contrarian value) and from our 100% virtual-currency simulation across 3.2M atomic comic equities and 65 Second-Rail Asset surfaces.",
    quote:
      "In ordinary prose, repetition is bloat; in quantitative market design, multi-instrument triangulation is how deep financial intuition is forged—watching one atomic comic shock reprice villain indices, bond spreads, forward curves, ETFs, volatility gauges, and option chains simultaneously.",
    wordCount: "4-Page Free Sample",
    pagesInTextbook: "Prologue, pp. 1, 3, 15, 39 (of 40 pp.)",
    readTime: "9 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-prologue/page_001.jpg",
        pageNumber: 1,
        label: "Book Two • Prologue, Page 1 — Title Plate: The Emergence of Cultural Equity & The Two-Rail Valuation Mesh",
      },
      {
        src: "/book-pages/b2-prologue/page_003.jpg",
        pageNumber: 3,
        label: "Book Two • Prologue, Page 3 — §P.1 Opening: Simulation Scope Boundary & Crossing From Book One Into Exchange Math",
      },
      {
        src: "/book-pages/b2-prologue/page_015.jpg",
        pageNumber: 15,
        label: "Book Two • Prologue, Page 15 — Figure P.5 & Fantastic Four #5: 3.2M Atomic Equities Powering 65 Derived Asset Surfaces",
      },
      {
        src: "/book-pages/b2-prologue/page_039.jpg",
        pageNumber: 39,
        label: "Book Two • Prologue, Page 39 — Quantitative Summary: Fourteen Core Rules & Equations Governing Chapters 1–12",
      },
    ],
  },
  {
    id: "book2-vol01-economic-ontology",
    bookId: "book-two",
    volume: "BOOK TWO • CHAPTER 1",
    chapter: "Chapter 1 (40-Page Edition)",
    title: "Economic Ontology, Asset Boundaries & Balance-Sheet Persistence",
    subtitle: "GAAP Cost vs. ASC 958 Museums ($0) vs. 28% IRC § 1(h)(4) Tax • 17 U.S.C. § 109 First Sale • Zero Fake Data Covenant • UCC Art. 7 & SHA-256",
    topic: "BALANCE-SHEET ACCOUNTING, FIRST SALE & LEDGER PERSISTENCE",
    summary:
      "A 4-page sample from the 40-page Book Two, Chapter 1 publication edition: how Corporate GAAP (ASC 360), accredited public museums (FASB ASC 958 $0 carry), federal tax law (28% IRC § 1(h)(4) ceiling, § 408(m) IRA ban, § 170(e) Related-Use & § 1014 basis rules), and ASC 820 Exchange marks value the exact same copy of Amazing Spider-Man #1—alongside 17 U.S.C. § 109 First Sale chattel autonomy, LIBOR-to-SOFR sparse-grid honesty, Pacioli $0.00 conservation, and UCC Article 7 serial bailment.",
    quote:
      "Every clause in that twenty-nine-word Fair Market Value standard carries mathematical teeth in thin collectible markets: summing spot prices naively overstates liquidatable equity whenever position size exceeds thirty-day market turnover.",
    wordCount: "4-Page Free Sample (40pp Ch. 1)",
    pagesInTextbook: "Ch. 1, pp. 1, 4, 13, 39",
    readTime: "10 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-vol01/page_001.jpg",
        pageNumber: 1,
        label: "Book Two • Chapter 1, Page 1 — Cover: Economic Ontology, Asset Boundaries & Balance-Sheet Persistence (40 Pages)",
      },
      {
        src: "/book-pages/b2-vol01/page_004.jpg",
        pageNumber: 4,
        label: "Book Two • Chapter 1, Page 4 — Figure 1.1, Amazing Spider-Man #1 & Table 1.1: The Ontological Phase Transition",
      },
      {
        src: "/book-pages/b2-vol01/page_013.jpg",
        pageNumber: 13,
        label: "Book Two • Chapter 1, Page 13 — 1721 Lady Blunt Stradivarius & Figure 1.6: The 17 U.S.C. § 109 / § 202 Artifact–IP Firewall",
      },
      {
        src: "/book-pages/b2-vol01/page_039.jpg",
        pageNumber: 39,
        label: "Book Two • Chapter 1, Page 39 — Quantitative Summary: Fourteen Core Balance-Sheet Rules & Equations",
      },
    ],
  },
  {
    id: "book2-vol02-financial-constellation-theory",
    bookId: "book-two",
    volume: "BOOK TWO • CHAPTER 2",
    chapter: "Chapter 2 (36-Page Edition)",
    title: "The Asset Universe, Nine Canonical Ages & Financial Constellation Theory",
    subtitle: "Chow Era Breaks • Chapman Capture–Recapture & Crack-Out Deflation • Settled 70/70 CE70, PPiX 100 & Composite • Perron–Frobenius Graph Pricing",
    topic: "BENCHMARK INDICES, CENSUS DEFLATION & CONSTELLATION GRAPHS",
    summary:
      "A 4-page sample from the 36-page Book Two, Chapter 2 publication edition: Chow structural-break testing across Nine Canonical Ages (1897–2026), ecological capture–recapture survivor bounds and grade-cusp crack-out deflation, our Four-Benchmark Index System (complete 70/70 settled CE70, PPiX 100 velocity, 170-book PPIX Composite, and uncapped CE100 shelf), and Financial Constellation Theory under Perron–Frobenius spectral stability.",
    quote:
      "Traditional comic price trackers commit the pre-Eulerian mistake of treating every comic book as an isolated statistical island—estimating Fantastic Four #49 in a vacuum without noticing that Fantastic Four #48 and Silver Surfer #1 just surged 18% on forty cleared trades.",
    wordCount: "4-Page Free Sample (36pp Ch. 2)",
    pagesInTextbook: "Ch. 2, pp. 1, 4, 23, 35",
    readTime: "10 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-vol02/page_001.jpg",
        pageNumber: 1,
        label: "Book Two • Chapter 2, Page 1 — Cover: The Asset Universe, Nine Canonical Ages & Financial Constellation Theory (36 Pages)",
      },
      {
        src: "/book-pages/b2-vol02/page_004.jpg",
        pageNumber: 4,
        label: "Book Two • Chapter 2, Page 4 — Figure 2.1 & Equation 2.1: Nine Canonical Ages Survivorship & Chow Break Testing",
      },
      {
        src: "/book-pages/b2-vol02/page_023.jpg",
        pageNumber: 23,
        label: "Book Two • Chapter 2, Page 23 — Figure 2.10, Tintin #8 & Equation 2.7: Radial Constellation Topology G = (V, E, W)",
      },
      {
        src: "/book-pages/b2-vol02/page_035.jpg",
        pageNumber: 35,
        label: "Book Two • Chapter 2, Page 35 — Quantitative Summary: Fourteen Core Universe, Census, Index & Constellation Rules",
      },
    ],
  },
  {
    id: "book2-vol03-empirical-valuation",
    bookId: "book-two",
    volume: "BOOK TWO • CHAPTER 3",
    chapter: "Chapter 3 (32-Page Edition)",
    title: "Empirical Valuation, Hedonic Surfaces, Repeat-Sale Econometrics & Sparse Matrix Pricing",
    subtitle: "4D Rosen Surfaces • Ramsay Monotone Cubic I-Splines • Empirical-Bayes AVE / WAV / TAW • Case–Shiller WRS & Split-Conformal Bounds",
    topic: "HEDONIC SURFACES, REPEAT SALES & SPARSE MATRIX PRICING",
    summary:
      "A 4-page sample from the 32-page Book Two, Chapter 3 publication edition: Sherwin Rosen four-dimensional log-hedonic surfaces parameterized with Ramsay monotone cubic I-splines (capturing 4.19× CGC 9.6-to-9.8 cliffs with 0.0% grade inversions), municipal-bond matrix pricing across 298.78M cells (keeping 97.39% silent Level 1 cells strictly NULL), James–Stein Empirical-Bayes shrinkage, the AVE / Bühlmann WAV / account TAW stack, Case–Shiller repeat-sale GLS, and split-conformal 95% intervals.",
    quote:
      "Every quantitative valuation system in cultural equity lives or dies on a single foundational test: how accurately can it price an asset cell that did not trade today without fabricating a print or importing a wrong-grade price?",
    wordCount: "4-Page Free Sample (32pp Ch. 3)",
    pagesInTextbook: "Ch. 3, pp. 1, 4, 13, 31",
    readTime: "10 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-vol03/page_001.jpg",
        pageNumber: 1,
        label: "Book Two • Chapter 3, Page 1 — Cover: Empirical Valuation, Hedonic Surfaces, Repeat-Sale Econometrics & Sparse Matrix Pricing (32 Pages)",
      },
      {
        src: "/book-pages/b2-vol03/page_004.jpg",
        pageNumber: 4,
        label: "Book Two • Chapter 3, Page 4 — Carl Friedrich Gauss & Figure 3.1: Nonlinear Sheldon Convexity Cliff on Batman #251",
      },
      {
        src: "/book-pages/b2-vol03/page_013.jpg",
        pageNumber: 13,
        label: "Book Two • Chapter 3, Page 13 — Figure 3.7, Spawn #1 & Equation 3.4: Three-Tier AVE / WAV / TAW Stack & Bühlmann Staleness Decay",
      },
      {
        src: "/book-pages/b2-vol03/page_031.jpg",
        pageNumber: 31,
        label: "Book Two • Chapter 3, Page 31 — Quantitative Summary: Fourteen Core Valuation, Repeat-Sale & Matrix-Pricing Rules",
      },
    ],
  },
  {
    id: "book2-vol04-market-microstructure",
    bookId: "book-two",
    volume: "BOOK TWO • CHAPTER 4",
    chapter: "Chapter 4 (30-Page Edition)",
    title: "Scarcity, Hoard Lockup, Market Microstructure & Simulated Order Books",
    subtitle: "2008 Porsche–VW Squeeze • Kyle's Lambda (λ_k) • Glosten–Milgrom & VPIN Toxicity • Walrasian Call Auctions & Almgren–Chriss Whales",
    topic: "FLOAT LOCKUP, SPREAD PHYSICS & ORDER-BOOK EXECUTION",
    summary:
      "A 4-page sample from the 30-page Book Two, Chapter 4 publication edition: terminal supply inelasticity (ε_S ≤ 0), mover-stayer zero-sale estimation exposing 3.4×–11.4× naive census market-cap illusions, the October 2008 Porsche–Volkswagen float-squeeze prohibition on physical slab shorting, Three-World venue separation, Kyle's lambda, Glosten–Milgrom adverse selection, 50-bucket VPIN toxicity defense, twice-daily Walrasian call auctions, and Almgren–Chriss Whale block slicing.",
    quote:
      "Valuation answers what a cultural asset is worth in equilibrium; market microstructure answers what happens when an actual buyer or seller tries to trade twenty copies before Friday afternoon.",
    wordCount: "4-Page Free Sample (30pp Ch. 4)",
    pagesInTextbook: "Ch. 4, pp. 1, 5, 20, 29",
    readTime: "9 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-vol04/page_001.jpg",
        pageNumber: 1,
        label: "Book Two • Chapter 4, Page 1 — Cover: Scarcity, Hoard Lockup, Market Microstructure & Simulated Order Books (30 Pages)",
      },
      {
        src: "/book-pages/b2-vol04/page_005.jpg",
        pageNumber: 5,
        label: "Book Two • Chapter 4, Page 5 — Figure 4.2, Börse Frankfurt & Equation 4.1: Hoard Lockup & The 2008 Porsche–VW Squeeze",
      },
      {
        src: "/book-pages/b2-vol04/page_020.jpg",
        pageNumber: 20,
        label: "Book Two • Chapter 4, Page 20 — Table 4.14, Incredible Hulk #181 & Figure 4.12: Walrasian Calls & Almgren–Chriss Whale Slicing",
      },
      {
        src: "/book-pages/b2-vol04/page_029.jpg",
        pageNumber: 29,
        label: "Book Two • Chapter 4, Page 29 — Quantitative Summary: Fourteen Core Scarcity, Float & Market-Microstructure Rules",
      },
    ],
  },
];

// Curated architectural syllabus of Book Two (Prologue + Chapters 1–12) showcased on /book
export const BOOK_TWO_CHAPTER_ARCHITECTURE: BookTwoChapterSpec[] = [
  {
    code: "PROLOGUE",
    title: "The Emergence of Cultural Equity & The Two-Rail Mesh",
    subtitle: "Three-World Rule, CE70 + PPiX 100 + Composite, 3.2M Equities → 65 Surfaces, Black–Scholes, DCA & Contrarians",
    metrics: "40 Pages • 14 SVGs • 12 Tables • 24 Plates",
    summary:
      "40-page analytical foundation for Book Two: why the $15M Action Comics #1 private sale hides survivorship and weekly market breadth, how ~1M municipal bonds mirror thin comics, how 3.2M atomic comic equities power 65 Second-Rail Asset surfaces, and verified live telemetry for Whales, pledges, and burnout.",
  },
  {
    code: "CHAPTER 1",
    title: "Economic Ontology, Asset Boundaries & Balance-Sheet Persistence",
    subtitle: "GAAP Cost vs. ASC 958 Museums ($0) vs. 28% IRC § 1(h)(4) Tax, 17 U.S.C. § 109 First Sale, Zero Fake Data Covenant & UCC Art. 7",
    metrics: "40 Pages • 16 SVGs • 19 Tables • 24 Plates",
    summary:
      "40-page balance-sheet foundation: how Corporate GAAP (cost), ASC 958 museums ($0), federal tax law (28% ceiling, § 408(m) IRA ban, blockage & Related-Use rules), and ASC 820 Exchange marks value identical slabs—plus First Sale autonomy, 16 edition SKUs, LIBOR-to-SOFR sparse-grid honesty, Pacioli $0.00 conservation, UCC Art. 7 bailment, and 5 forensic stress audits.",
  },
  {
    code: "CHAPTER 2",
    title: "The Asset Universe, Nine Canonical Ages & Financial Constellation Theory",
    subtitle: "Chow Era Breaks, Chapman Capture–Recapture, Crack-Out Deflation, Settled 70/70 CE70, PPiX 100 & Perron–Frobenius Graphs",
    metrics: "36 Pages • 16 SVGs • 21 Tables • 24 Plates",
    summary:
      "36-page universe and index foundation: Chow structural breaks across Nine Ages, ecological capture–recapture survivor bounds, grade-cusp crack-out census deflation, the complete 70/70 settled CE70 roster + PPiX 100 + 170-issue PPIX Composite + CE100 shelf, chained divisor continuity, Perron–Frobenius constellation shock propagation, and Engle–Granger era co-integration.",
  },
  {
    code: "CHAPTER 3",
    title: "Empirical Valuation, Hedonic Surfaces, Repeat-Sale Econometrics & Matrix Pricing",
    subtitle: "4D Rosen Surfaces, Ramsay Monotone Cubic I-Splines, Empirical-Bayes AVE / WAV / TAW, Case–Shiller WRS & Split-Conformal Bounds",
    metrics: "32 Pages • 16 SVGs • 21 Tables • 24 Plates",
    summary:
      "32-page econometric pricing engine: four-dimensional Rosen hedonic surfaces with monotone cubic I-splines (capturing 4.19× 9.6-to-9.8 cliffs with 0.0% grade inversions), municipal-bond matrix pricing across 298.78M cells (97.39% Level 1 NULL), Morris Empirical-Bayes shrinkage, the AVE / Bühlmann WAV / account TAW stack, Geltner de-smoothing, Case–Shiller 3-step WRS, and split-conformal 95% intervals.",
  },
  {
    code: "CHAPTER 4",
    title: "Scarcity, Hoard Lockup, Market Microstructure & Simulated Order Books",
    subtitle: "2008 Porsche–VW Squeeze, Kyle's Lambda (λ), Glosten–Milgrom & VPIN Toxicity, Walrasian Calls & Almgren–Chriss Whales",
    metrics: "30 Pages • 16 SVGs • 21 Tables • 24 Plates",
    summary:
      "30-page execution and liquidity engine: terminal supply inelasticity, zero-sale hoard mixtures exposing 3.4×–11.4× naive census-cap illusions, the 2008 Porsche–VW physical-short ban, Three-World venue separation, Kyle's lambda, Glosten–Milgrom adverse selection, 50-bucket VPIN toxicity defense, Four-Tier routing (CDA, DMMs, Walrasian Call Auctions, RFQ), and Almgren–Chriss Whale slicing.",
  },
  {
    code: "CHAPTER 5",
    title: "Behavioral Collectibles Finance, DCA, Contrarians & Estates",
    subtitle: "Kahneman–Tversky Loss Aversion, Harmonic-Mean DCA, Grade Compression & Pedigrees",
    metrics: "29 Equations • Graham/Dreman Value & Burnout",
    summary:
      "Unites real collector psychology (disposition lock-in, Sunk-Cost traps, contrarian trough buying, Mile High estate dispersions) with live Supabase three-level burnout telemetry across brokers, firm cultures, and rival poaching.",
  },
  {
    code: "CHAPTER 6",
    title: "Studio Catalysts, Information Entropy & Event Studies",
    subtitle: "48-Hour Shock Multiplier Λ_eff, Epidemic Mania Curves & Post-Premiere Decay",
    metrics: "15 Equations • Cross-Rail Shock Transmission",
    summary:
      "Applies MacKinlay event studies and Shannon logarithmic surprise to movie announcements—tracing how a single atomic catalyst spikes, overshoots, ripples across Second-Rail Villain/Creator/Option surfaces, and mean-reverts.",
  },
  {
    code: "CHAPTER 7",
    title: "Fat-Tail Risk, Circuit Breakers & Replay of the 1993 Crash",
    subtitle: "2010 SEC LULD Halts, LTCM Collateral Haircuts, Pareto EVT & Deleveraging",
    metrics: "16 Equations • 32 Tables • Crash Crucible",
    summary:
      "Shows why thin collectibles violate bell-curve risk assumptions—engineering Generalized Pareto tail risk, 40% LTV collateral caps, LULD call-auction halts, and a quantitative replay of the 1993 speculator bust.",
  },
  {
    code: "CHAPTER 8",
    title: "The Twenty-Five Simulated Firms, Pledge Cohorts & Whales",
    subtitle: "Five Areas of Excellence, 50 FINRA/CFA Exams, Double-Blind Parity & 190 Rivalries",
    metrics: "103 Equations • 652,185 Supabase Client Rows",
    summary:
      "Details how the 25 fictional firms recruit pledge cohorts across 50 real credentials, manage Level 1–6 client loads (16 down to 10), interact with Whales ($220K–$23.02M) behind a double-blind curtain, and compete across 190 directed pairs.",
  },
  {
    code: "CHAPTER 9",
    title: "The Second-Rail Instrument Stack: 16 Families & 65 Surfaces",
    subtitle: "Collateralized Bonds, Futures Carry, ETFs, Cohort Vol ($VPP) & Skewed Black–Scholes",
    metrics: "98 Equations • 48 Tables • Zero Raw Comics on Rail Two",
    summary:
      "Walks formula-by-formula through all 65 Second-Rail surfaces: pricing Municipal and Era Bonds, Cost-of-Carry Futures, Total-Return Swaps, Creation/Redemption ETFs, VIX-style Cohort Volatility gauges, and gated 3rd-Friday Options directly from underlying comic equities.",
  },
  {
    code: "CHAPTER 10",
    title: "Integrated Macro Stress Test: The Galactus Shock Ledger",
    subtitle: "Full-Lifecycle Shock Propagation Across Both Rails & Double-Entry Conservation",
    metrics: "76 Equations • 45 Tables • Zero-Leakage Audit",
    summary:
      "Runs a complete end-to-end stress test inside the virtual exchange—proving that atomic comic equities, Second-Rail derivatives, circuit breakers, margin haircuts, and clearing ledgers balance to $0.00 under extreme stress.",
  },
  {
    code: "CHAPTERS 11 & 12",
    title: "The Century Custody Horizon & 208-Equation Master Formulary",
    subtitle: "Svalbard Physical Preservation, Cryptographic Hash Migration & Plain-English Proofs",
    metrics: "208 Equations • Master Symbol & Formula Reference",
    summary:
      "Closes Book Two with 100-year paper conservation vs. post-quantum ledger durability (Chapter 11) and a self-contained 208-equation plain-English and mathematical reference handbook (Chapter 12).",
  },
];
