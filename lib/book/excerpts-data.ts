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
    volume: "BOOK ONE • CAPSTONE FINALE",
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
];

// Three official free sample chapters from Book Two:
// Panel Profits: The Architecture of a Persistent Financial Civilization (by Gregory D. Goyins).
export const BOOK_TWO_EXCERPTS: BookExcerpt[] = [
  {
    id: "book2-vol01-economic-ontology",
    bookId: "book-two",
    volume: "BOOK TWO • VOLUME I",
    chapter: "Volume I (§1.1)",
    title: "Economic Ontology, Asset Boundaries & Balance-Sheet Persistence",
    subtitle: "Phase Transition From 10¢ Pulp Good to Bearer-Form Cultural Equity & dS(t)/dt ≤ 0",
    topic: "BALANCE-SHEET ACCOUNTING & PHYSICAL INELASTICITY",
    summary:
      "A 3-page sample from Book Two, Volume I: Gregory D. Goyins formalizes how FASB accounting, museum non-capitalization rules, and federal tax law treat cultural objects—and defines the three conditions under which a serialized comic book crosses into an irreplaceable cultural equity instrument.",
    quote:
      "While publishing conglomerates can print millions of modern reprints, digital facsimiles, or trade paperbacks, they cannot manufacture a single additional physical specimen printed in June 1938 on the original rotary presses.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "Vol. I, pp. 1–3 (of 148 pp.)",
    readTime: "8 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-vol01/page_0029.jpg",
        pageNumber: 1,
        label: "Book Two • Volume I, Page 1 — Opener: Economic Ontology, Asset Boundaries, and Persistence",
      },
      {
        src: "/book-pages/b2-vol01/page_0030.jpg",
        pageNumber: 2,
        label: "Book Two • Volume I, Page 2 — §1.1 Table 1.1: Ontological Classification Matrix of Sequential Art Assets",
      },
      {
        src: "/book-pages/b2-vol01/page_0031.jpg",
        pageNumber: 3,
        label: "Book Two • Volume I, Page 3 — §1.1.2 Historical Cost vs. Mark-to-Market & Equation 1.1 (dS/dt ≤ 0)",
      },
    ],
  },
  {
    id: "book2-vol02-financial-constellation-theory",
    bookId: "book-two",
    volume: "BOOK TWO • VOLUME II",
    chapter: "Volume II (§2.1 & §2.4)",
    title: "The Nine Canonical Ages & Financial Constellation Theory (FCT)",
    subtitle: "Cover-Year Risk Regimes, Capture-Recapture Census Math & Multiplicative Network Pricing",
    topic: "GRAPH ECONOMETRICS & CENSUS SURVIVORSHIP",
    summary:
      "A 3-page sample from Book Two, Volume II: segmenting sequential art into nine bounded historical risk-return regimes (1937–Present) and deriving the multiplicative Financial Constellation operator linking macro-anchor benchmarks, hedonic estimates, neighbor cross-elasticities, and tradable float.",
    quote:
      "Taking logarithms turns the Financial Constellation operator into a linear sum: the log valuation is a weighted blend of the macro-anchor benchmark, the issue's own hedonic surface, neighbor log-returns, and tradable float.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "Vol. II, pp. 1–2, 77 (of 193 pp.)",
    readTime: "9 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-vol02/page_0177.jpg",
        pageNumber: 1,
        label: "Book Two • Volume II, Page 1 — Opener: The Asset Universe, Nine Ages & Financial Constellation Theory",
      },
      {
        src: "/book-pages/b2-vol02/page_0178.jpg",
        pageNumber: 2,
        label: "Book Two • Volume II, Page 2 — §2.1 Table 2.1: The Nine-Age Panel Profits Calendar (1937–Present)",
      },
      {
        src: "/book-pages/b2-vol02/page_0253.jpg",
        pageNumber: 77,
        label: "Book Two • Volume II, Page 77 — Equations 2.16–2.17: Dimensional Integrity & Worked Constellation Valuation",
      },
    ],
  },
  {
    id: "book2-vol04-scarcity-microstructure",
    bookId: "book-two",
    volume: "BOOK TWO • VOLUME IV",
    chapter: "Volume IV (§4.1)",
    title: "Scarcity Hazard Rates, Supply Elasticity & Thin-Float Microstructure",
    subtitle: "Three-Phase Attrition Curves (Readership, Neglect, Collecting) & Lignin Hydrolysis",
    topic: "SURVIVAL KINETICS & ORDER-BOOK MICROSTRUCTURE",
    summary:
      "A 3-page sample from Book Two, Volume IV: why constant-hazard attrition fails on vintage comics, how piecewise hazard rates model Golden Age survivorship from 1,000,000 newsstand copies down to ~1,230 survivors, and why zero supply elasticity amplifies demand shocks across thin order books.",
    quote:
      "Of every million copies sold in 1940, roughly 970,000 vanish within the first seven years; yet even a 2% annual hazard across sixty years of collecting removes another 70% of the copies that survived.",
    wordCount: "3-Page Free Sample",
    pagesInTextbook: "Vol. IV, pp. 3–4, 7 (of 151 pp.)",
    readTime: "9 min read",
    renderedPageImages: [
      {
        src: "/book-pages/b2-vol04/page_0554.jpg",
        pageNumber: 3,
        label: "Book Two • Volume IV, Page 3 — §4.1.1 Piecewise Three-Phase Golden Age Hazard Model (Table 4.1)",
      },
      {
        src: "/book-pages/b2-vol04/page_0555.jpg",
        pageNumber: 4,
        label: "Book Two • Volume IV, Page 4 — §4.1.3 Hazard Regimes Across All Nine Canonical Ages",
      },
      {
        src: "/book-pages/b2-vol04/page_0558.jpg",
        pageNumber: 7,
        label: "Book Two • Volume IV, Page 7 — Equation 4.2 (Demand Shock Amplification) & Lignin Acid Hydrolysis",
      },
    ],
  },
];

// Curated architectural syllabus of Book Two's strongest quantitative chapters showcased on /book
export const BOOK_TWO_CHAPTER_ARCHITECTURE: BookTwoChapterSpec[] = [
  {
    code: "PROLOGUE",
    title: "The Emergence of Cultural Equity",
    subtitle: "Four Hobby-Market Pathologies, Mei–Moses Repeat Sales & Continuous Double Auctions",
    metrics: "14 Sections • Survival Law S(t) = N₀sᵗ",
    summary:
      "Why ten-cent industrial newsprint evolved into eight-figure cultural capital—from 1938 newsstands to the $15,000,000 Action Comics #1 benchmark—and the simulation architecture built to study it with zero real money at risk.",
  },
  {
    code: "VOLUME I",
    title: "Economic Ontology, Asset Boundaries & Persistence",
    subtitle: "GAAP/Museum Balance-Sheet Treatment, Artifact–IP Separation & Zero Fake Data Covenant",
    metrics: "148 Pages • 14 Equations • 70 Tables",
    summary:
      "Formalizes the phase transition from consumable periodical to bearer-form cultural equity, strict monotonic supply decay (dS/dt ≤ 0), newsstand vs. direct-edition fungibility boundaries, UCC bailment, and append-only double-entry conservation.",
  },
  {
    code: "VOLUME II",
    title: "The Nine Canonical Ages & Financial Constellation Theory",
    subtitle: "Lincoln–Petersen Capture-Recapture Census Math, 70-Seat CE70 & Network Co-Movement",
    metrics: "193 Pages • 30 Equations • 125 Tables",
    summary:
      "Corrects graded population counts for crack-and-resubmit inflation, separates vaulted museum lockup from tradable float, and derives Financial Constellation Theory (FCT) to price character, creator, and storyline clusters as weighted graphs.",
  },
  {
    code: "VOLUME III",
    title: "Empirical Valuation, Hedonic Surfaces & Reference Pricing",
    subtitle: "Four-Dimensional Grade–Price Surface, Rosen Hedonics & Case–Shiller Repeat Sales",
    metrics: "182 Pages • 35 Equations • 191 Tables",
    summary:
      "Constructs continuous, monotone condition-price surfaces across grades 0.5–9.8 using Sherwin Rosen hedonic regressions, Bailey–Muth–Nourse repeat-sales pairs, Empirical Bayes thin-cell shrinkage, and Diebold–Mariano forecast tests.",
  },
  {
    code: "VOLUME IV",
    title: "Scarcity Kinetics, Tradable Float & Market Microstructure",
    subtitle: "Piecewise Hazard Curves, Kyle's Lambda (λ), Glosten–Milgrom Spreads & VPIN Toxicity",
    metrics: "151 Pages • 38 Equations • 65 Tables",
    summary:
      "Models multi-decade paper attrition alongside continuous double-auction limit order books, adverse-selection bid-ask widening, midpoint block crossing, informed-flow toxicity (VPIN), and designated market-maker obligations.",
  },
  {
    code: "VOLUME V",
    title: "Behavioral Collectibles Finance & Estate Dispersion",
    subtitle: "Kahneman–Tversky Prospect Theory, Disposition Lock-In, Pedigrees & Fiduciary Custody",
    metrics: "Behavioral Econometrics • 29 Equations",
    summary:
      "Quantifies loss aversion, peak-comp anchoring, the endowment effect, falling-market volume droughts, and single-owner pedigree estate dispersions from the Mile High hoard to modern institutional auctions.",
  },
  {
    code: "VOLUME VI",
    title: "Catalyst Transmission & Thin-Market Event Studies",
    subtitle: "Attention-Decay Kernels, SIR Mania Curves, Overshoot Oscillations & Rumor Ledgers",
    metrics: "108 Pages • 15 Equations • Event Econometrics",
    summary:
      "Adapts MacKinlay thin-trade event-study econometrics to film announcements, creator milestones, and archival discoveries—separating temporary speculative overshoot from permanent repricing.",
  },
  {
    code: "VOLUME VII",
    title: "Tail Risk, Multi-Tier Circuit Breakers & Stress Testing",
    subtitle: "Balkema–de Haan Extreme Value Theory, LULD Halts, Omega Ratio & 1993 Crash Replay",
    metrics: "119 Pages • 16 Equations • 32 Tables",
    summary:
      "Replaces Gaussian assumptions with Generalized Pareto fat tails, dynamic margin haircuts, Limit-Up/Limit-Down call-auction halts, and a full quantitative replay of the mid-1990s comic speculator deleveraging collapse.",
  },
  {
    code: "VOLUME VIII",
    title: "The Twenty-Five Institutional Firms & Interfirm Networks",
    subtitle: "Five Areas of Financial Excellence, 190 Directed Rivalry Pairs & Capital Adequacy",
    metrics: "120 Pages • 103 Equations • 46 Tables",
    summary:
      "Formalizes balance sheets, risk appetites, syndicate formation, and 190 directed trust/competition edges across the simulation's twenty-five institutional firms—benchmarking index giants, custodians, macro desks, and advisory boutiques.",
  },
  {
    code: "VOLUME IX",
    title: "The Fifteen-Layer Instrument Stack & Clearing Infrastructure",
    subtitle: "Standardized Equity Units, Repo Credit, Closed/Open-End NAV, Options & Waterfalls",
    metrics: "132 Pages • 98 Equations • 48 Tables",
    summary:
      "Specifies all fifteen simulated instrument layers—from physical vault receipts and fractional shares to fixed-income spreads, ETF creation/redemption baskets, options on thin floats, tranche waterfalls, and central clearing.",
  },
  {
    code: "VOLUME X",
    title: "Integrated Macro Case Study: The Galactus Lifecycle Shock",
    subtitle: "End-to-End Shock Propagation, Circuit-Breaker Call Auction, Rebalancing & Audit",
    metrics: "89 Pages • 76 Equations • Full Double-Entry Ledger",
    summary:
      "Walks step-by-step through a systemic narrative shock across every subsystem: order-book imbalance, circuit-breaker halt, call-auction discovery, CE70 index rebalancing, collateral margin calls, and final double-entry audit.",
  },
  {
    code: "EPILOGUE & FORMULARY",
    title: "The Century Horizon & 208-Equation Master Formulary",
    subtitle: "100-Year Depository Survival, Post-Quantum Ledger Permanence & Worked Proofs",
    metrics: "153 Pages • 208 Equations • Appendices A–J",
    summary:
      "Models physical census survival vs. cryptographic hash migration over a 100-year horizon, paired with the complete master symbol directory, 208-equation formulary, worked numerical proofs, and academic bibliography.",
  },
];
