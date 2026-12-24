import { resolveExamDomain, type LabMode } from "./exam-domains";

export type { LabMode };

export interface LearnSection {
  heading: string;
  paragraphs: string[];
  formulaLabel?: string;
  formulaText?: string;
}

export interface LearnQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearnLesson {
  slug: string;
  order: number;
  track: string;
  level: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  labMode?: LabMode;
  isCertificationDesk?: boolean;
  certMetadata?: {
    courseId: number;
    certName: string;
    authority: string;
    region: string;
    track: string;
    level: number;
    difficultyLevel: number;
  };
  objectives: string[];
  sections: LearnSection[];
  workedExample: {
    title: string;
    detail: string;
    href: string;
  };
  crossAssetCallout?: {
    title: string;
    detail: string;
    href: string;
  };
  quiz: LearnQuizQuestion[];
  prevSlug: string | null;
  prevTitle: string | null;
  nextSlug: string | null;
  nextTitle: string | null;
}

export const FLAGSHIP_QUANT_MODULES: LearnLesson[] = [
  {
    slug: "nine-era-physical-survival",
    order: 1,
    track: "Quantitative Supply Physics",
    level: 1,
    title: "Module 1: Nine-Era Physical Survival & Attrition",
    subtitle:
      "How two-stage wholesale return pulping and post-sale household attrition govern physical comic scarcity from Platinum (<1938) to Post-Modern (2017+).",
    estimatedMinutes: 12,
    objectives: [
      "Compute total physical survival rate S_total,e = (1 - R_e) × (1 - D_e) across all nine publishing eras.",
      "Distinguish returnable newsstand distribution (R_e > 0) from non-returnable Direct Market exclusives (R_e = 0 post-1972).",
      "Interpret surviving physical pools without confusing print runs for active graded float.",
    ],
    sections: [
      {
        heading: "1. The Closed-Form Two-Stage Attrition Identity",
        paragraphs: [
          "Every physical comic book enters the world through a two-stage survival funnel. First, unsold newsstand copies are stripped and pulped by wholesalers at an era-calibrated return rate R_e. Second, copies that actually reach readers face household attrition D_e—basement moisture, attic heat, childhood wear, and paper drives.",
          "Across our 341,596-issue catalog, Platinum (<1938) survives at 3.50% (R_e = 0.65, D_e = 0.90), Golden (1938–1945) at 5.76%, Atomic (1946–1955) at 7.80%, Silver (1956–1969) at 11.20%, Bronze (1970–1983) at 23.40%, Copper (1984–1991) at 67.86%, Modern (1992–2001) at 84.64%, Independent (2002–2016) at 93.12%, and Post-Modern (2017+) at 97.02%.",
        ],
        formulaLabel: "Two-Stage Survival Rate",
        formulaText: "S_total,e = (1 - R_e) × (1 - D_e)   |   For Direct Market (1973+): R_e = 0",
      },
      {
        heading: "2. The 1973 Direct Market Structural Break",
        paragraphs: [
          "Beginning in 1973, Phil Seuling's Direct Market shifted comic shop orders to non-returnable terms. Setting R_e = 0 for Direct editions dramatically increases net distributed copies compared to newsstand editions of the exact same issue.",
        ],
      },
    ],
    workedExample: {
      title: "Amazing Spider-Man #252 (1984, Copper Age)",
      detail:
        "Copper Direct copies carry R_e = 0.00 and D_e = 0.13 (S_total = 87.00%), whereas Copper Newsstand copies suffer R_e = 0.22 wholesale returns (S_total = 67.86%).",
      href: "/comics/4991236#supply-tear-sheet",
    },
    quiz: [
      {
        prompt: "What happens to wholesale return rate R_e for a 1986 Direct Market exclusive comic?",
        options: [
          "R_e = 0.22 (Copper newsstand baseline)",
          "R_e = 0.00 (Direct Market non-returnable terms)",
          "R_e = 0.48 (Bronze baseline)",
        ],
        correctIndex: 1,
        explanation:
          "Direct Market exclusives from 1973 onward are non-returnable, so R_e = 0.00 while household attrition D_e remains active.",
      },
    ],
    prevSlug: null,
    prevTitle: null,
    nextSlug: "edition-channel-multipliers",
    nextTitle: "Module 2: Edition Channel Multipliers",
  },
  {
    slug: "edition-channel-multipliers",
    order: 2,
    track: "Quantitative Supply Physics",
    level: 2,
    title: "Module 2: Edition Channel Multipliers & Micro-Floats",
    subtitle:
      "Partitioning parent gross print runs across Direct Market, US Newsstand, Canadian Price Variants (4.9%), Mark Jewelers (1.5%), and Whitman (2.5%).",
    estimatedMinutes: 10,
    objectives: [
      "Allocate parent gross print runs into edition-specific physical floats.",
      "Identify Edition Mispricing Opportunities (MOS) where variant scarcity far exceeds price premium.",
    ],
    sections: [
      {
        heading: "1. Channel Allocation Shares",
        paragraphs: [
          "A single parent issue often masks extreme micro-floats inside specialized distribution channels. Panel Profits partitions parent gross print runs across Direct Market, US Newsstand, Canadian Price Variants (0.049 share), Mark Jewelers military-base inserts (0.015 share), and Whitman multi-pack variants (0.025 share).",
        ],
        formulaLabel: "Edition Mispricing Opportunity Score",
        formulaText: "MOS = (G_direct / G_variant) / (P_9.8,variant / P_9.8,direct)",
      },
      {
        heading: "2. Reading the Edition Mispricing Screener",
        paragraphs: [
          "When a Newsstand or Canadian Price Variant has 10× fewer surviving 9.8 candidates than the Direct edition, yet trades at only a 1.3× price multiple, MOS exceeds 7.5—flagging a structural supply mispricing.",
        ],
      },
    ],
    workedExample: {
      title: "Live Edition Mispricing Screener",
      detail:
        "Compare Direct vs. Newsstand and CPV theoretical 9.8 pools side-by-side inside the Supply Screeners.",
      href: "/screeners",
    },
    quiz: [
      {
        prompt: "What channel allocation share does Panel Profits assign to Canadian Price Variants (CPVs)?",
        options: ["1.5% (0.015)", "2.5% (0.025)", "4.9% (0.049)"],
        correctIndex: 2,
        explanation:
          "Canadian Price Variants represent 4.9% (0.049) of parent print allocation in the v5 channel model.",
      },
    ],
    prevSlug: "nine-era-physical-survival",
    prevTitle: "Module 1: Nine-Era Physical Survival",
    nextSlug: "cgc-115-slot-census-matrix",
    nextTitle: "Module 3: 115-Slot CGC Census Matrix",
  },
  {
    slug: "cgc-115-slot-census-matrix",
    order: 3,
    track: "CGC Census Analytics",
    level: 2,
    title: "Module 3: The 115-Slot CGC Census Matrix & Latent Supply",
    subtitle:
      "Decomposing 23 grades × 5 label categories to measure empirical 9.8 grade yield and lower-bound ungraded latent supply.",
    estimatedMinutes: 14,
    objectives: [
      "Navigate the 23 × 5 = 115 CGC census tensor (Universal, Signature Series, Qualified, Restored, Conserved).",
      "Compute Empirical 9.8 Grade Yield (Y_9.8) and Lower-Bound Ungraded Latent Supply (L_9.8).",
    ],
    sections: [
      {
        heading: "1. Why Label Separation Matters",
        paragraphs: [
          "Combining Universal Blue labels with Signature Series, Restored, Qualified, and Conserved slabs distorts true condition scarcity. Panel Profits tracks all 115 slots independently across 12,783,975 census cells while keeping unrecorded non-Universal breakdowns strictly NULL rather than fabricating zeros.",
        ],
        formulaLabel: "Latent 9.8 Supply Lower Bound",
        formulaText: "Y_9.8 = C_9.8 / C_total   |   L_9.8 = max(0, P_9.8 - C_9.8)",
      },
      {
        heading: "2. Pool Saturation Ratio",
        paragraphs: [
          "Comparing effective CGC 9.8 slabs (C_9.8) against the theoretical 9.8 pool (P_9.8) reveals whether an issue's high-grade supply is already slabbed (high saturation) or still sitting ungraded in collections (high latent supply).",
        ],
      },
    ],
    workedExample: {
      title: "Moon Knight #1 (1980, Bronze Age)",
      detail:
        "Inspect all 115 CGC census slots, label totals, and 9.8 grade yield directly on the Moon Knight #1 tear sheet.",
      href: "/comics/2400286#supply-tear-sheet",
    },
    quiz: [
      {
        prompt: "How many total grade-by-label slots exist in the Panel Profits CGC Census Matrix?",
        options: ["23 slots", "50 slots", "115 slots (23 grades × 5 labels)"],
        correctIndex: 2,
        explanation:
          "The CGC Census Matrix tracks 23 numeric grades (10.0 down to 0.5) across 5 label categories = 115 slots.",
      },
    ],
    prevSlug: "edition-channel-multipliers",
    prevTitle: "Module 2: Edition Channel Multipliers",
    nextSlug: "conditional-ev-grading-bmax",
    nextTitle: "Module 4: Conditional EV Grading & B_max",
  },
  {
    slug: "conditional-ev-grading-bmax",
    order: 4,
    track: "Grading Arbitrage",
    level: 3,
    title: "Module 4: Conditional EV Grading & Show Bin B_max",
    subtitle:
      "Pricing raw comic submissions using Near-Mint+ conditional probabilities (9.2–9.8) and the 50% margin-of-safety B_max ceiling.",
    estimatedMinutes: 15,
    objectives: [
      "Avoid the naive 9.8 subtraction trap on low-yield black-cover or square-bound books.",
      "Compute Expected Slab Value E[V_slab] and Expected Net Profit E[Profit].",
      "Apply B_max = max(0, 0.50 × P_9.8 - $45) in back-issue bins.",
    ],
    sections: [
      {
        heading: "1. Conditional Near-Mint+ Probabilities",
        paragraphs: [
          "Naive grading math assumes a clean raw book will grade 9.8. In reality, conditional grade probabilities p_g = C_g / (C_9.8 + C_9.6 + C_9.4 + C_9.2) weight the convexity step-downs: 1.00× at 9.8, 0.48× at 9.6, 0.30× at 9.4, and 0.20× at 9.2.",
        ],
        formulaLabel: "Expected Value & Bin Radar Ceiling",
        formulaText: "E[Profit] = Sum(p_g × V_g) - (P_raw + F_grade)   |   B_max = max(0, 0.50 × P_9.8 - $45)",
      },
      {
        heading: "2. Liquidity Guardrails",
        paragraphs: [
          "Positive EV alone is not enough when comps are stale. Execute grading arbitrage only when two-way market liquidity satisfies at least 5 verified 9.8 sales and 5 verified raw sales.",
        ],
      },
    ],
    workedExample: {
      title: "Invincible #1 (2003, Independent)",
      detail:
        "At $150 raw + $45 fee, verified 9.8 average ($6,544.26) yields E[V_slab] = $3,610.91 and E[Net Profit] = +$3,415.91.",
      href: "/comics/2410063#supply-tear-sheet",
    },
    quiz: [
      {
        prompt: "If a comic's verified CGC 9.8 average is $290 and the grading fee is $45, what is B_max?",
        options: ["$245", "$100", "$145"],
        correctIndex: 1,
        explanation: "B_max = max(0, 0.50 × $290 - $45) = $145 - $45 = $100.",
      },
    ],
    prevSlug: "cgc-115-slot-census-matrix",
    prevTitle: "Module 3: 115-Slot CGC Census Matrix",
    nextSlug: "portfolio-scarcity-scoring",
    nextTitle: "Module 5: Portfolio Scarcity Scoring",
  },
  {
    slug: "portfolio-scarcity-scoring",
    order: 5,
    track: "Portfolio Construction",
    level: 4,
    title: "Module 5: Portfolio Scarcity Scoring & Concentration Risk",
    subtitle:
      "Auditing personal comic collections by log-scaled surviving supply, era concentration, and value-weighted scarcity.",
    estimatedMinutes: 11,
    objectives: [
      "Compute per-holding scarcity score S_i = clamp(1, 100, round(100 - 16 × log10(C_central,i))).",
      "Balance Modern high-yield liquidity against Golden/Silver/Copper structural scarcity.",
    ],
    sections: [
      {
        heading: "1. Value-Weighted Scarcity Score",
        paragraphs: [
          "A portfolio of 50 high-print Modern slabs carries very different physical scarcity than a 5-book Silver/Bronze core. Portfolio Audit scores each matched holding from 1 to 100 on a logarithmic physical survival curve and weights by market value.",
        ],
        formulaLabel: "Log-Scaled Holding Scarcity",
        formulaText: "S_i = min(100, max(1, round(100 - 16 × log10(C_central,i))))",
      },
    ],
    workedExample: {
      title: "Upload Your Collection CSV",
      detail:
        "Run a live scarcity & grading-candidate audit against your holdings on the Portfolio Scarcity Audit desk.",
      href: "/portfolio-audit",
    },
    quiz: [
      {
        prompt: "What happens to a holding's Scarcity Score S_i as surviving physical supply C_central decreases?",
        options: [
          "S_i increases toward 100",
          "S_i decreases toward 1",
          "S_i stays constant",
        ],
        correctIndex: 0,
        explanation:
          "Because S_i = 100 - 16 × log10(C_central), lower surviving physical supply yields a higher Scarcity Score.",
      },
    ],
    prevSlug: "conditional-ev-grading-bmax",
    prevTitle: "Module 4: Conditional EV Grading & B_max",
    nextSlug: "comic-equities-and-derivatives",
    nextTitle: "Module 6: Comic Equities, Indices & Derivatives",
  },
  {
    slug: "comic-equities-and-derivatives",
    order: 6,
    track: "Exchange Mechanics",
    level: 5,
    title: "Module 6: Comic Equities, Indices & Derivatives Pricing",
    subtitle:
      "Understanding CE70, PPIX 100, Black-Scholes effective volatility with news catalyst shocks, and forward carry curves.",
    estimatedMinutes: 14,
    objectives: [
      "Read CE70 and PPIX 100 sovereign index constituents and float telemetry.",
      "Interpret Black-Scholes effective volatility and liquidity regimes (OPEN, THIN, STRESSED, LOCKED).",
    ],
    sections: [
      {
        heading: "1. Sovereign Equity Contracts & Benchmarks",
        paragraphs: [
          "Benchmark contracts such as CE70 and PPIX 100 aggregate verified secondary-market prices across constitutional comic seats. Each underlying equity links physical census float directly to order-book liquidity.",
        ],
        formulaLabel: "Cross-Era Scarcity Value Score",
        formulaText: "SVS = (P_9.8 × ln(1 + N_9.8 sales)) / ln(max(Pool_9.8, 1) + 10)",
      },
    ],
    workedExample: {
      title: "CE70 Sovereign Index Dossier",
      detail:
        "Inspect live index levels, constitutional seats, and lead constituent supply tear sheets on the Equities Trading Floor.",
      href: "/equity/CE70",
    },
    quiz: [
      {
        prompt: "Which benchmark tracks 70 constitutional blue-chip comic equity seats?",
        options: ["PPIX 100", "CE70", "GC-CPI"],
        correctIndex: 1,
        explanation: "CE70 is the 70-seat blue-chip Sovereign Comic Equity benchmark.",
      },
    ],
    prevSlug: "portfolio-scarcity-scoring",
    prevTitle: "Module 5: Portfolio Scarcity Scoring",
    nextSlug: "golden-atomic-age-attrition",
    nextTitle: "Module 7: Golden & Atomic Age Attrition",
  },
  {
    slug: "golden-atomic-age-attrition",
    order: 7,
    track: "Era Regimes & Variants",
    level: 2,
    title: "Module 7: Golden & Atomic Age Attrition (1938–1955)",
    subtitle:
      "WWII paper drives, the 1954 Senate Subcommittee shock, and extreme survival decay (<0.5% surviving pools) across Platinum, Golden, and Atomic issues.",
    estimatedMinutes: 12,
    labMode: "COMIC_BMAX",
    objectives: [
      "Quantify compound wholesale stripping and wartime paper-drive attrition across 1938–1955 issues.",
      "Model why Platinum (3.50%), Golden (5.76%), and Atomic (7.80%) survivors exhibit inelastic 9.8 supply.",
    ],
    sections: [
      {
        heading: "1. Wartime Paper Drives & The 1954 Senate Inflection",
        paragraphs: [
          "Golden Age (1938–1945) and Atomic Age (1946–1955) comic books endured catastrophic physical attrition. WWII scrap-paper drives destroyed entire warehouse and household runs, while the 1954 Senate Subcommittee on Juvenile Delinquency and Comics Code Authority collapsed pre-code horror and crime distribution.",
          "With wholesale return rates R_e of 0.28–0.35 and household attrition D_e of 0.88–0.92, total physical survival is 5.76% in Golden and 7.80% in Atomic—and high-grade 9.8 priors φ_era sit at just 0.10% to 0.15%.",
        ],
        formulaLabel: "Golden & Atomic Compound Survival",
        formulaText: "S_Golden = (1 - 0.28)(1 - 0.92) = 0.0576   |   S_Atomic = (1 - 0.35)(1 - 0.88) = 0.0780",
      },
    ],
    workedExample: {
      title: "Golden & Atomic Age Census Leaders",
      detail:
        "Inspect surviving Golden and Atomic issues in the Cross-Era Blue-Chip Index.",
      href: "/screeners",
    },
    quiz: [
      {
        prompt: "What is the combined total survival rate S_total,e for Golden Age (1938–1945) comics under R_e = 0.28 and D_e = 0.92?",
        options: ["11.20%", "5.76%", "23.40%"],
        correctIndex: 1,
        explanation: "S_Golden = (1 - 0.28) × (1 - 0.92) = 0.72 × 0.08 = 0.0576 (5.76%).",
      },
    ],
    prevSlug: "comic-equities-and-derivatives",
    prevTitle: "Module 6: Comic Equities & Derivatives",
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
      "The 1973 Direct Market non-returnability override (R_effective = 0.0) and the newsstand-to-direct distribution inflection.",
    estimatedMinutes: 12,
    labMode: "COMIC_BMAX",
    objectives: [
      "Contrast Silver Age (11.20% survival) with Bronze Age (23.40% newsstand vs. 45.00% Direct survival).",
      "Apply the 1973 Direct Market structural break where R_effective drops to 0.00.",
    ],
    sections: [
      {
        heading: "1. The 1973 Non-Returnable Direct Market Break",
        paragraphs: [
          "Prior to 1973, virtually 100% of U.S. comic books shipped through returnable newsstand wholesalers, where unsold copies were stripped and pulped (R_Silver = 0.44, R_Bronze = 0.48). Starting in 1973, Direct Market specialty shops bought non-returnable stock (R_effective = 0.00).",
          "For a Bronze Age (1970–1983) issue with D_e = 0.55, shifting from Newsstand to Direct nearly doubles physical survival from 23.40% to 45.00%.",
        ],
        formulaLabel: "Bronze Newsstand vs. Direct Survival",
        formulaText: "S_Bronze,Newsstand = (1 - 0.48)(1 - 0.55) = 0.2340   |   S_Bronze,Direct (1973+) = 1 - 0.55 = 0.4500",
      },
    ],
    workedExample: {
      title: "Silver & Bronze Grading Arbitrage",
      detail:
        "Inspect live Silver and Bronze issues in the Grading Arbitrage screener.",
      href: "/screeners",
    },
    quiz: [
      {
        prompt: "Why do post-1972 Direct Market editions survive at a higher rate than Newsstand editions of the same Bronze Age issue?",
        options: [
          "Direct Market copies were printed on thicker cardstock",
          "Direct Market terms eliminated wholesale stripping (R_effective = 0.00)",
          "Newsstand copies were excluded from CGC grading",
        ],
        correctIndex: 1,
        explanation: "Non-returnable Direct Market terms set wholesale return pulping R_e = 0.00 from 1973 onward.",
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
      "Print-run inflation vs. late-era newsstand collapse (2% share) and condition-sensitive modern keys (<35% 9.8 grade yield).",
    estimatedMinutes: 11,
    labMode: "COMIC_BMAX",
    objectives: [
      "Identify high-survival modern books whose black or square-bound covers suppress 9.8 yield below 35%.",
      "Separate high-print-run Direct copies from 2%-share post-2001 Newsstand survivors.",
    ],
    sections: [
      {
        heading: "1. Condition-Sensitive Traps in High-Survival Eras",
        paragraphs: [
          "From Copper (1984–1991, 67.86% newsstand / 87.00% Direct survival) through Independent (93.12%) and Post-Modern (97.02%), overall physical survival is high—yet certain issues remain extraordinarily scarce in CGC 9.8.",
          "Matte black covers, foil/die-cut gimmicks, and square-bound spines drive empirical 9.8 yields (Y_9.8 = C_9.8 / C_Universal) well below 35%, creating Condition Sleepers where 9.6→9.8 spreads expand sharply.",
        ],
        formulaLabel: "Condition Sleeper Yield Screen",
        formulaText: "Y_9.8 = C_9.8 / C_Universal < 0.35   (with C_Universal ≥ 20)",
      },
    ],
    workedExample: {
      title: "Condition Sleepers Screener",
      detail:
        "Inspect live Copper and Modern issues with sub-35% 9.8 grade yields.",
      href: "/screeners",
    },
    quiz: [
      {
        prompt: "What defines a Condition Sleeper in high-survival Copper or Modern eras?",
        options: [
          "An issue with zero CGC submissions",
          "An issue whose empirical 9.8 grade yield Y_9.8 sits below 35% due to manufacturing or cover sensitivity",
          "Any comic with a print run above 500,000 copies",
        ],
        correctIndex: 1,
        explanation: "Condition Sleepers have high physical survival but low empirical 9.8 grade yield (<35%), making 9.8 slabs disproportionately scarce.",
      },
    ],
    prevSlug: "silver-bronze-structural-break",
    prevTitle: "Module 8: Silver & Bronze Structural Break",
    nextSlug: "cpv-and-specialty-inserts",
    nextTitle: "Module 10: CPV & Specialty Inserts",
  },
  {
    slug: "cpv-and-specialty-inserts",
    order: 10,
    track: "Era Regimes & Variants",
    level: 3,
    title: "Module 10: Canadian Price Variants & Specialty Inserts",
    subtitle:
      "Econometrics of 1982–1986 Canadian Price Variants (4.9% share), Whitman multi-packs (2.5%), and Mark Jewelers inserts (1.5%).",
    estimatedMinutes: 12,
    labMode: "COMIC_BMAX",
    objectives: [
      "Partition parent print runs using exact CPV (0.049), Whitman (0.025), and Mark Jewelers (0.015) channel weights.",
      "Spot structural variant mispricings where scarcity ratios exceed price multiples (MOS > 1.0).",
    ],
    sections: [
      {
        heading: "1. Micro-Channel Allocation & Variant Scarcity",
        paragraphs: [
          "Between October 1982 and August 1986, Canadian newsstand issues carried higher CAD cover prices (75¢/95¢) across roughly 4.9% of total print runs. Military-base Mark Jewelers inserts represented ~1.5%, and Whitman multi-pack variants ~2.5%.",
          "Because these editions were distributed into rougher retail channels, their surviving 9.8 pools are often 15× to 40× smaller than Direct Market counterparts—yet frequently trade at modest price premiums.",
        ],
        formulaLabel: "Specialty Channel Shares & MOS",
        formulaText: "w_CPV = 0.049  |  w_Whitman = 0.025  |  w_MarkJewelers = 0.015   |   MOS = (G_direct / G_var) / (P_9.8,var / P_9.8,direct)",
      },
    ],
    workedExample: {
      title: "Edition Mispricing Screener",
      detail:
        "Compare live Direct, Newsstand, CPV, and Mark Jewelers scarcity multiples.",
      href: "/screeners",
    },
    quiz: [
      {
        prompt: "What parent print-run share does Panel Profits allocate to 1982–1986 Canadian Price Variants (CPVs)?",
        options: ["1.5% (0.015)", "2.5% (0.025)", "4.9% (0.049)"],
        correctIndex: 2,
        explanation: "Canadian Price Variants receive a 4.9% (0.049) allocation share, compared to 2.5% for Whitman and 1.5% for Mark Jewelers.",
      },
    ],
    prevSlug: "copper-modern-sleepers",
    prevTitle: "Module 9: Copper & Modern Condition Sleepers",
    nextSlug: "thin-market-microstructure",
    nextTitle: "Module 11: Thin-Market Microstructure",
  },
  {
    slug: "thin-market-microstructure",
    order: 11,
    track: "Exchange Mechanics",
    level: 4,
    title: "Module 11: Thin-Market Microstructure & Custody Partitioning",
    subtitle:
      "Third-party grading as quality assaying (Akerlof lemons solution), slabbed custody vs. raw liquidity, and bid-ask dispersion.",
    estimatedMinutes: 13,
    labMode: "FINRA_BOND_PARITY",
    objectives: [
      "Model how CGC/CBCS encapsulation resolves Akerlof asymmetric-information discounts in raw comics.",
      "Separate verified completed clearing prices from thin-book dealer asking spreads.",
    ],
    sections: [
      {
        heading: "1. Assaying, Information Asymmetry & Bid-Ask Width",
        paragraphs: [
          "Raw comic books suffer from classic Akerlof adverse selection: buyers discount ungraded copies because hairline spine ticks, hidden restoration, or color touch can drop a 9.8 candidate to 8.5. Third-party encapsulation acts as standardized quality assaying.",
          "Once assayed, slabbed custody trades on tighter bid-ask spreads than raw copies—while Panel Profits strictly enforces separate price ladders by exact edition and grade so a 9.8 price never leaks onto ungraded or lower-grade holdings.",
        ],
        formulaLabel: "Assayed Custody Spread & Liquidity",
        formulaText: "Spread_% = (Ask - Bid) / Mid   |   Assayed Liquidity > Raw Liquidity for Standardized Grades",
      },
    ],
    workedExample: {
      title: "Sovereign Equities & Verified Sales Ledger",
      detail:
        "Inspect live bid-ask liquidity and verified auction realizations on the Equities Floor.",
      href: "/equities",
    },
    quiz: [
      {
        prompt: "How does third-party encapsulation (CGC/CBCS) solve the Akerlof 'market for lemons' problem in collectibles?",
        options: [
          "By guaranteeing future price appreciation",
          "By providing standardized independent condition assaying that reduces buyer adverse-selection discounts",
          "By merging all editions into a single price",
        ],
        correctIndex: 1,
        explanation: "Independent grading assays condition and restoration status, reducing information asymmetry and tightening secondary-market spreads.",
      },
    ],
    prevSlug: "cpv-and-specialty-inserts",
    prevTitle: "Module 10: CPV & Specialty Inserts",
    nextSlug: "epistemic-provenance-audit",
    nextTitle: "Module 12: Epistemic Provenance & Zero-Synthetic-Data Auditing",
  },
  {
    slug: "epistemic-provenance-audit",
    order: 12,
    track: "Exchange Mechanics",
    level: 5,
    title: "Module 12: Epistemic Provenance & Zero-Synthetic-Data Auditing",
    subtitle:
      "REPORTED / DERIVED / MODELED / UNAVAILABLE truth hierarchy, strict NULL handling for unpriced assets, and SHA-256 manifest verification.",
    estimatedMinutes: 14,
    labMode: "RISK_VAR_SHARPE",
    objectives: [
      "Audit print-run and census provenance across REPORTED, DERIVED, MODELED, and UNAVAILABLE states.",
      "Enforce the Zero Synthetic Data Covenant: preserve NULLs instead of fabricating zeros or interpolated prices.",
    ],
    sections: [
      {
        heading: "1. The Four-State Epistemic Truth Hierarchy",
        paragraphs: [
          "Every print-run and supply metric in Panel Profits' 341,596-issue warehouse carries an explicit provenance tag: REPORTED (cited Statement of Ownership or publisher disclosure), DERIVED (adjacent-issue interpolation), MODELED (era/publisher baseline), or UNAVAILABLE.",
          "Similarly, the 12,783,975 CGC 115-slot cells preserve NULL whenever non-Universal grade breakdowns are unrecorded, and every batch export is locked with a 64-character SHA-256 row and manifest hash before Supabase ingestion.",
        ],
        formulaLabel: "Epistemic Guardrail & Manifest Integrity",
        formulaText: "Unpriced => NULL (Never Interpolated)   |   Non-9.8 => Never 9.8 FMV   |   SHA-256 Verified Manifest",
      },
    ],
    workedExample: {
      title: "Live Warehouse Provenance & Analytics",
      detail:
        "Inspect live canonical, v5 supply, and CGC 115-slot counts on the Analytics desk.",
      href: "/analytics",
    },
    quiz: [
      {
        prompt: "Under Panel Profits' Zero Synthetic Data Covenant, how must an issue with no verified completed sales be represented?",
        options: [
          "Estimate a price from its 9.8 guide ratio",
          "Remain explicitly unpriced (NULL) rather than inventing a synthetic value",
          "Copy the nearest sibling series price",
        ],
        correctIndex: 1,
        explanation: "Missing prices remain unpriced (NULL), and non-9.8 holdings never receive 9.8 valuations.",
      },
    ],
    prevSlug: "thin-market-microstructure",
    prevTitle: "Module 11: Thin-Market Microstructure",
    nextSlug: null,
    nextTitle: null,
  },
];

export function slugifyCourseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildCourseLesson(
  course: { id: number; certId?: number; name: string; level: number },
  allCourses: Array<{ id: number; certId?: number; name: string; level: number }>,
  cert?: {
    id: number;
    name: string;
    authority: string;
    region: string;
    track: string;
    difficultyLevel: number;
  }
): LearnLesson {
  const idx = allCourses.findIndex((c) => c.id === course.id);
  const prev = idx > 0 ? allCourses[idx - 1] : null;
  const next = idx >= 0 && idx < allCourses.length - 1 ? allCourses[idx + 1] : null;
  const track = course.name.split("—")[0]?.trim() || "Securities & Valuation";
  const stageLabel = course.name.split("—").slice(1).join("—").trim() || `Level ${course.level}`;
  const domain = resolveExamDomain(course.name);
  const availableLevels = Object.keys(domain.levelFocus)
    .map(Number)
    .sort((a, b) => a - b);
  const resolvedLevelKey =
    domain.levelFocus[course.level]
      ? course.level
      : availableLevels[Math.min(course.level - 1, availableLevels.length - 1)] || 1;
  const levelSpec = domain.levelFocus[resolvedLevelKey];

  const qIdx = (course.level - 1) % domain.quizPool.length;
  const primaryQuiz = domain.quizPool[qIdx];
  const secondaryQuiz =
    domain.quizPool.length > 1 ? domain.quizPool[(qIdx + 1) % domain.quizPool.length] : null;
  const quiz = secondaryQuiz ? [primaryQuiz, secondaryQuiz] : [primaryQuiz];

  return {
    slug: String(course.id),
    order: course.id,
    track: cert ? `${cert.authority} · ${cert.track}` : domain.discipline,
    level: course.level,
    title: course.name,
    subtitle: `${domain.discipline} · ${stageLabel} — ${levelSpec.topic}.`,
    estimatedMinutes: 10 + course.level * 3,
    labMode: domain.labMode,
    isCertificationDesk: true,
    certMetadata: {
      courseId: course.id,
      certName: cert?.name || track,
      authority: cert?.authority || "Professional Credential",
      region: cert?.region || "Global",
      track: cert?.track || domain.discipline,
      level: course.level,
      difficultyLevel: cert?.difficultyLevel || course.level,
    },
    objectives: [
      `${track} (${stageLabel}): ${levelSpec.topic}.`,
      ...domain.coreConcepts.slice(0, 2),
    ],
    sections: [
      {
        heading: levelSpec.topic,
        paragraphs: [levelSpec.detail],
        formulaLabel: levelSpec.formulaLabel,
        formulaText: levelSpec.formulaText,
      },
    ],
    workedExample: domain.caseStudy,
    crossAssetCallout: domain.crossAssetCallout,
    quiz,
    prevSlug: prev ? String(prev.id) : null,
    prevTitle: prev ? prev.name : null,
    nextSlug: next ? String(next.id) : null,
    nextTitle: next ? next.name : null,
  };
}
