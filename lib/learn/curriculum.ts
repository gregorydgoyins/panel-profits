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
  objectives: string[];
  sections: LearnSection[];
  workedExample: {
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
  course: { id: number; name: string; level: number },
  allCourses: Array<{ id: number; name: string; level: number }>
): LearnLesson {
  const idx = allCourses.findIndex((c) => c.id === course.id);
  const prev = idx > 0 ? allCourses[idx - 1] : null;
  const next = idx >= 0 && idx < allCourses.length - 1 ? allCourses[idx + 1] : null;
  const track = course.name.split("—")[0]?.trim() || "Securities & Valuation";

  const levelFocusMap: Record<number, { focus: string; moduleHref: string; moduleLabel: string }> = {
    1: {
      focus: "Nine-Era Physical Survival (S_total,e = (1 - R_e) × (1 - D_e)) and primary bibliographic identity.",
      moduleHref: "/learn/nine-era-physical-survival",
      moduleLabel: "Module 1: Nine-Era Survival",
    },
    2: {
      focus: "Edition Channel Multipliers (Direct, Newsstand, CPV 4.9%, Mark Jewelers 1.5%) and the 115-Slot CGC Census Matrix.",
      moduleHref: "/learn/cgc-115-slot-census-matrix",
      moduleLabel: "Module 3: 115-Slot CGC Matrix",
    },
    3: {
      focus: "Conditional EV Grading Simulation, Near-Mint+ probability weighting, and Show & Bin B_max risk limits.",
      moduleHref: "/learn/conditional-ev-grading-bmax",
      moduleLabel: "Module 4: Conditional EV & B_max",
    },
    4: {
      focus: "Portfolio Scarcity Scoring (log-scaled surviving supply) and multi-era capital allocation.",
      moduleHref: "/learn/portfolio-scarcity-scoring",
      moduleLabel: "Module 5: Portfolio Scarcity",
    },
    5: {
      focus: "Sovereign Equity execution, CE70 index telemetry, and Black-Scholes volatility regimes.",
      moduleHref: "/learn/comic-equities-and-derivatives",
      moduleLabel: "Module 6: Comic Equities & Derivatives",
    },
  };

  const focusMeta = levelFocusMap[course.level] || levelFocusMap[1];

  return {
    slug: String(course.id),
    order: course.id,
    track,
    level: course.level,
    title: course.name,
    subtitle: `Level ${course.level} ${track} curriculum connecting institutional securities standards with Panel Profits' v5 physical supply and CGC census analytics.`,
    estimatedMinutes: 8 + course.level * 2,
    objectives: [
      `Master ${track} Level ${course.level} market standards and risk controls.`,
      `Apply ${focusMeta.focus}`,
      "Separate verified completed sales from guide estimates and ungraded latent supply.",
    ],
    sections: [
      {
        heading: `1. ${track} Core Principles & Market Structure`,
        paragraphs: [
          `In ${course.name}, practitioners translate traditional financial discipline—bid-ask liquidity, provenance verification, and capital-at-risk sizing—onto collectible comic equities. Every position starts with verifiable physical supply rather than ungrounded asking prices.`,
          `At Level ${course.level}, your primary quantitative lens centers on ${focusMeta.focus}`,
        ],
        formulaLabel: "Core Decision Benchmark",
        formulaText: "B_max = max(0, 0.50 × P_9.8 - $45)   |   SVS = (P_9.8 × ln(1 + N_9.8)) / ln(max(Pool_9.8, 1) + 10)",
      },
      {
        heading: "2. Practical Desk Execution on Panel Profits",
        paragraphs: [
          `Before committing capital to a raw submission or sovereign equity ticket, inspect the issue's Supply Tear Sheet (#supply-tear-sheet), verify two-way sales liquidity, and benchmark edition scarcity against Direct Market baselines.`,
        ],
      },
    ],
    workedExample: {
      title: `Explore ${focusMeta.moduleLabel}`,
      detail:
        "Pair this credential unit with the live Supply Screeners, Bin Radar, and Portfolio Scarcity Audit tools.",
      href: focusMeta.moduleHref,
    },
    quiz: [
      {
        prompt: `When evaluating a comic equity or raw submission in ${track}, which price evidence takes precedence?`,
        options: [
          "Unverified seller asking prices",
          "Verified completed transactions matched by exact edition and grade",
          "Substituting a 9.8 price onto a raw or 8.0 copy",
        ],
        correctIndex: 1,
        explanation:
          "Panel Profits strictly separates verified completed sales by exact edition and grade, and never assigns a 9.8 valuation to non-9.8 holdings.",
      },
    ],
    prevSlug: prev ? String(prev.id) : null,
    prevTitle: prev ? prev.name : null,
    nextSlug: next ? String(next.id) : null,
    nextTitle: next ? next.name : null,
  };
}
