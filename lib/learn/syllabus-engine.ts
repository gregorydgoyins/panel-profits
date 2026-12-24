import { resolveExamDomain, type LabMode } from "./exam-domains";

export interface SyllabusGateProblem {
  id: string;
  title: string;
  scenario: string;
  prompt: string;
  unitPrefix?: string;
  unitSuffix?: string;
  expectedValue: number;
  tolerance: number;
  hint: string;
  solutionNote: string;
}

export type TrackTier = "TERMINAL_LICENSE" | "PRACTITIONER_TRACK" | "FELLOWSHIP_SEQUENCE";

export interface CourseSyllabus {
  courseId: number;
  certId: number;
  certName: string;
  authority: string;
  region: string;
  track: string;
  level: number;
  difficultyLevel: number;
  title: string;
  trackTier: TrackTier;
  trackTierLabel: string;
  moduleCount: 3 | 4 | 5;
  estimatedMinutes: number;
  scopeSummary: string;
  sequencePos: number;
  sequenceTotal: number;
  prerequisiteCourseId: number | null;
  prerequisiteCourseTitle: string | null;
  bookCitation: string;
  labMode: LabMode;
  module1Finance: {
    heading: string;
    paragraphs: string[];
    underTheHoodLabel: string;
    underTheHoodFormula: string;
  };
  module2History: {
    heading: string;
    paragraphs: string[];
  };
  module4AbilityShift: {
    gained: string[];
    shed: string[];
  };
  module5Capstone?: {
    heading: string;
    paragraphs: string[];
  };
  gateExam: SyllabusGateProblem;
  prevCourseId: number | null;
  prevCourseTitle: string | null;
  nextCourseId: number | null;
  nextCourseTitle: string | null;
}

export function classifyTrackTier(sequenceTotal: number): TrackTier {
  if (sequenceTotal <= 2) return "TERMINAL_LICENSE";
  if (sequenceTotal >= 5) return "FELLOWSHIP_SEQUENCE";
  return "PRACTITIONER_TRACK";
}

interface CourseRow {
  id: number;
  certId?: number;
  name: string;
  level: number;
}

interface CertRow {
  id: number;
  name: string;
  authority: string;
  region: string;
  track: string;
  difficultyLevel: number;
}

function selectBookCitation(labMode: LabMode, level: number): string {
  if (labMode === "FINRA_BOND_PARITY") {
    return level <= 2
      ? "Panel Profits Book I (Ch. 2–4: Distribution & Assaying) & Book II (Ch. 3: Liquidity & Spreads)"
      : "Panel Profits Book III (Ch. 5–7: Autonomous Brokerage & Surveillance)";
  }
  if (labMode === "CFA_TVM_NPV") {
    return "Panel Profits Book II (Ch. 1–5: Grade-Stratified FMV Lattices) & Book IV (Ch. 4: Carry & Derivatives)";
  }
  if (labMode === "WEALTH_AFTER_TAX") {
    return "Panel Profits Book I (Ch. 6: Cultural Stewardship) & Book IV (Ch. 1–2: Portfolio Scarcity & Cost Basis)";
  }
  if (labMode === "RISK_VAR_SHARPE") {
    return "Panel Profits Book III (Ch. 8: Regime Telemetry) & Book IV (Appendix A & B: Stress & Provenance)";
  }
  return "Panel Profits Book I & Book IV (9-Era Physical Attrition & EV Playbook)";
}

function selectComicHistoryModule(labMode: LabMode, level: number, courseName: string) {
  if (labMode === "FINRA_BOND_PARITY") {
    return {
      heading: "Module II — Comic Book History & Physical Supply Context (Book I)",
      paragraphs: [
        `In ${courseName}, the financial rules of settlement, order routing, and buyer protection map directly onto how physical comic books evolved from unassayed 1938 newsstands into a regulated secondary market. Before 1973, unsold newsstand comics had their covers stripped off for distributor credit and the rest pulped—leaving zero secondary-market audit trail.`,
        `When Phil Seuling introduced the non-returnable Direct Market in 1973 and third-party grading (CGC/CBCS) later assayed condition into tamper-evident slabs, collectibles overcame George Akerlof's "used-car problem." Just as FINRA rules separate verified executions from unexecuted quotes, Panel Profits separates completed clearing prices from wishful online asking prices.`,
      ],
    };
  }
  if (labMode === "CFA_TVM_NPV") {
    return {
      heading: "Module II — Comic Book History & Physical Supply Context (Books I & II)",
      paragraphs: [
        `Valuation in ${courseName} mirrors the exact challenge solved in Panel Profits Book II: pricing assets that do not trade every second. A 1960s Silver Age key endured 44% newsstand stripping and six decades of attic heat and paper oxidation, leaving roughly 11% survival—and messy 1960s printing means fewer than four in a thousand survivors grade 9.8.`,
        `Because moving from a CGC 9.4 to a 9.8 can multiply value 4× to 8× while major auction houses charge ~20% buyer premiums, discounting future cash flows or sizing carry costs requires grade-stratified FMV lattices rather than blended averages.`,
      ],
    };
  }
  if (labMode === "WEALTH_AFTER_TAX") {
    return {
      heading: "Module II — Comic Book History & Physical Supply Context (Book I & Book IV)",
      paragraphs: [
        `Long-horizon wealth preservation in ${courseName} parallels how physical comic collections survive across generations. Golden Age (1938–1945) books lost over 94% of their print runs to WWII scrap-paper drives, and Atomic Age (1946–1955) horror/crime titles were burned and purged after the 1954 Senate Subcommittee hearings.`,
        `Only disciplined original-owner "pedigree" storage preserved high-grade 1940s books intact. Similarly, modern collectors who separate raw cost basis from grade-matched fair market value—and avoid substituting 9.8 prices onto 8.0 or raw holdings—protect real purchasing power across market cycles.`,
      ],
    };
  }
  return {
    heading: "Module II — Comic Book History & Physical Supply Context (Books I, III & IV)",
    paragraphs: [
      `Risk modeling in ${courseName} connects directly to physical supply elasticity across the nine comic eras. When a movie trailer drops for a 1990s polybagged speculator issue with 85%+ survival, thousands of ungraded raw copies flood grading companies within six months, compressing high-grade premiums.`,
      `By contrast, micro-channels like 1982–1986 Canadian Price Variants (4.9% share) and Mark Jewelers military-base inserts (1.5% share) carry inelastic physical floats. Quantifying tail risk and liquidity haircuts separates durable scarcity from temporary hype.`,
    ],
  };
}

function selectAbilityShift(labMode: LabMode, level: number) {
  if (labMode === "FINRA_BOND_PARITY") {
    return {
      gained: [
        "Unlock institutional bid-ask spread & order-book depth telemetry across sovereign comic equities",
        level >= 2
          ? "Unlock multi-edition parity & Newsstand/CPV mispricing screener routing"
          : "Unlock verified completed-sales ledger filtering by exact edition and grade",
      ],
      shed: [
        "Shed beginner retail small-lot priority fills and automated price-guard buffers",
        level >= 2 ? "Shed retail fee-waiver cushions on simulated execution tickets" : "Shed simplified single-price summary views",
      ],
    };
  }
  if (labMode === "CFA_TVM_NPV") {
    return {
      gained: [
        "Unlock grade-stratified FMV lattice inspection and 30-day option / forward carry surfaces",
        level >= 3
          ? "Unlock full 115-slot CGC census decomposition and latent ungraded pool estimators"
          : "Unlock edition-level scarcity multiples and cross-era index comparisons",
      ],
      shed: [
        "Shed beginner valuation training wheels and simplified retail price alerts",
        "Shed automated order-size caps on institutional screener workflows",
      ],
    };
  }
  if (labMode === "WEALTH_AFTER_TAX") {
    return {
      gained: [
        "Unlock Portfolio Weighted Scarcity Audit (0–100 log-scaled supply scoring)",
        "Unlock multi-era concentration risk diagnostics and tax-lot cost-basis separation",
      ],
      shed: [
        "Shed beginner portfolio diversification cushions and retail concentration warnings",
        "Shed small-account fee buffers on simulated rebalancing tickets",
      ],
    };
  }
  return {
    gained: [
      "Unlock 25-firm autonomous market surveillance, VaR stress telemetry & regime alerts",
      "Unlock Show & Bin Radar walk-away ceiling (B_max) and conditional EV grading simulation",
    ],
    shed: [
      "Shed beginner drawdown circuit-breaker buffers and retail training-wheel limits",
      "Shed simplified risk badges in favor of full tail-risk & liquidity diagnostics",
    ],
  };
}

function buildGateProblem(
  courseId: number,
  level: number,
  labMode: LabMode,
  courseName: string
): SyllabusGateProblem {
  // Deterministic course-specific parameters so every course computes a real, non-trivial number
  const seed = (courseId * 17 + level * 31) % 100;

  if (labMode === "FINRA_BOND_PARITY") {
    const muniYield = Number((3.4 + (seed % 15) * 0.1).toFixed(2));
    const taxBracket = [24, 28, 32, 35, 37][courseId % 5];
    const tey = Number((muniYield / (1 - taxBracket / 100)).toFixed(2));
    return {
      id: `gate-${courseId}`,
      title: `Applied Desk Gate — ${courseName}`,
      scenario: `A client in the ${taxBracket}% federal marginal tax bracket is comparing a tax-exempt municipal bond yielding ${muniYield.toFixed(2)}% against a taxable corporate issue.`,
      prompt: `Compute the exact Tax-Equivalent Yield (%) required on a taxable bond to match the municipal issue (round to 2 decimal places).`,
      unitSuffix: "%",
      expectedValue: tey,
      tolerance: 0.05,
      hint: "Divide the tax-exempt municipal yield by (1 minus the marginal tax rate).",
      solutionNote: `${muniYield.toFixed(2)}% / (1 - ${taxBracket / 100}) = ${tey.toFixed(2)}%.`,
    };
  }

  if (labMode === "CFA_TVM_NPV") {
    const fv = 1000 + (seed % 9) * 500;
    const rate = 6 + (courseId % 5);
    const years = 2 + (level % 4);
    const pv = Number((fv / Math.pow(1 + rate / 100, years)).toFixed(2));
    return {
      id: `gate-${courseId}`,
      title: `Applied Valuation Gate — ${courseName}`,
      scenario: `You are underwriting a ${years}-year zero-coupon cash flow (or forward collectible settlement) with a terminal payout of $${fv.toLocaleString("en-US")} at a ${rate}% annual discount rate.`,
      prompt: `Compute the exact Present Value (USD) today (round to 2 decimal places).`,
      unitPrefix: "$",
      expectedValue: pv,
      tolerance: 1.5,
      hint: "Discount the future value by (1 + r)^n where r is the annual rate and n is years.",
      solutionNote: `$${fv.toLocaleString("en-US")} / (1 + ${(rate / 100).toFixed(2)})^${years} = $${pv.toFixed(2)}.`,
    };
  }

  if (labMode === "WEALTH_AFTER_TAX") {
    const preTax = Number((6.5 + (seed % 10) * 0.3).toFixed(2));
    const tax = [20, 24, 28, 32][courseId % 4];
    const infl = 2.5;
    const realAfterTax = Number((((1 + (preTax / 100) * (1 - tax / 100)) / (1 + infl / 100) - 1) * 100).toFixed(2));
    return {
      id: `gate-${courseId}`,
      title: `Applied Wealth Planning Gate — ${courseName}`,
      scenario: `A portfolio earns ${preTax.toFixed(2)}% pre-tax in a ${tax}% effective tax bracket while annual inflation runs at ${infl.toFixed(2)}%.`,
      prompt: `Compute the exact After-Tax Real Return (%) using the Fisher equation (round to 2 decimal places).`,
      unitSuffix: "%",
      expectedValue: realAfterTax,
      tolerance: 0.06,
      hint: "First compute after-tax nominal return = preTax × (1 - tax), then divide (1 + afterTaxNominal) by (1 + inflation) and subtract 1.",
      solutionNote: `((1 + ${(preTax / 100).toFixed(4)} × ${(1 - tax / 100).toFixed(2)}) / 1.025) - 1 = ${realAfterTax.toFixed(2)}%.`,
    };
  }

  if (labMode === "RISK_VAR_SHARPE") {
    const portfolio = 500000 + (courseId % 6) * 250000;
    const vol = 14 + (seed % 12);
    const var99 = Number((portfolio * 2.3263 * (vol / 100 / Math.sqrt(252))).toFixed(2));
    return {
      id: `gate-${courseId}`,
      title: `Applied Risk Gate — ${courseName}`,
      scenario: `A clearinghouse desk holds a $${portfolio.toLocaleString("en-US")} book with ${vol}% annualized volatility (252 trading days/year, 99% normal quantile z = 2.3263).`,
      prompt: `Compute the 1-Day 99% Parametric Value at Risk (USD) (round to nearest dollar or 2 decimals).`,
      unitPrefix: "$",
      expectedValue: var99,
      tolerance: 50,
      hint: "Multiply Portfolio Notional × 2.3263 × (Annual Volatility / √252).",
      solutionNote: `$${portfolio.toLocaleString("en-US")} × 2.3263 × (${(vol / 100).toFixed(2)} / √252) = $${var99.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`,
    };
  }

  // Fallback COMIC_BMAX
  const p98 = 200 + (seed % 10) * 40;
  const bMax = Math.max(0, p98 * 0.5 - 45);
  return {
    id: `gate-${courseId}`,
    title: `Applied Bin-Ceiling Gate — ${courseName}`,
    scenario: `A verified CGC 9.8 copy clears at $${p98.toFixed(2)}, and grading + insured shipping costs $45.`,
    prompt: `Compute the strict 50%-safety Show & Bin walk-away raw bid ceiling (USD).`,
    unitPrefix: "$",
    expectedValue: bMax,
    tolerance: 0.5,
    hint: "Take 50% of the verified 9.8 price and subtract the $45 grading cost.",
    solutionNote: `(0.50 × $${p98.toFixed(2)}) - $45 = $${bMax.toFixed(2)}.`,
  };
}

export function buildCourseSyllabus(
  course: CourseRow,
  allCourses: CourseRow[],
  cert?: CertRow
): CourseSyllabus {
  const globalIdx = allCourses.findIndex((c) => c.id === course.id);
  const prevGlobal = globalIdx > 0 ? allCourses[globalIdx - 1] : null;
  const nextGlobal =
    globalIdx >= 0 && globalIdx < allCourses.length - 1 ? allCourses[globalIdx + 1] : null;

  // Group siblings within the same parent certification for sequential gating
  const certSiblings = allCourses
    .filter((c) => (course.certId ? c.certId === course.certId : c.name.split("—")[0] === course.name.split("—")[0]))
    .sort((a, b) => a.level - b.level || a.id - b.id);

  const seqIdx = certSiblings.findIndex((c) => c.id === course.id);
  const prereq = seqIdx > 0 ? certSiblings[seqIdx - 1] : null;

  const domain = resolveExamDomain(course.name);
  const stageLabel = course.name.split("—").slice(1).join("—").trim() || `Level ${course.level}`;
  const availableLevels = Object.keys(domain.levelFocus)
    .map(Number)
    .sort((a, b) => a - b);
  const resolvedLevelKey = domain.levelFocus[course.level]
    ? course.level
    : availableLevels[Math.min(course.level - 1, availableLevels.length - 1)] || 1;
  const levelSpec = domain.levelFocus[resolvedLevelKey];

  const sequenceTotal = certSiblings.length || 1;
  const sequencePos = seqIdx >= 0 ? seqIdx + 1 : 1;
  const trackTier = classifyTrackTier(sequenceTotal);
  const trackTierLabel =
    trackTier === "TERMINAL_LICENSE"
      ? `TERMINAL CREDENTIAL · ${sequenceTotal} CLASSES`
      : trackTier === "FELLOWSHIP_SEQUENCE"
      ? `FELLOWSHIP SEQUENCE · ${sequenceTotal} CLASSES`
      : `PRACTITIONER TRACK · ${sequenceTotal} CLASSES`;
  const moduleCount: 3 | 4 | 5 =
    trackTier === "TERMINAL_LICENSE" ? 3 : trackTier === "FELLOWSHIP_SEQUENCE" ? 5 : 4;
  const estimatedMinutes =
    trackTier === "TERMINAL_LICENSE"
      ? 8 + course.level * 2
      : trackTier === "FELLOWSHIP_SEQUENCE"
      ? 22 + course.level * 3
      : 14 + course.level * 3;
  const scopeSummary =
    trackTier === "TERMINAL_LICENSE"
      ? `3-Module Compact Gate — Unit ${sequencePos} of ${sequenceTotal} for fast ${cert?.name || "Credential"} qualification`
      : trackTier === "FELLOWSHIP_SEQUENCE"
      ? `5-Module Deep Capstone Seminar — Stage ${sequencePos} of ${sequenceTotal} in ${cert?.name || "Fellowship"}`
      : `4-Module Practitioner Syllabus — Stage ${sequencePos} of ${sequenceTotal} in ${cert?.name || "Track"}`;

  const module5Capstone =
    trackTier === "FELLOWSHIP_SEQUENCE"
      ? {
          heading: "Module V — Executive Clearinghouse & Multi-Asset Capstone",
          paragraphs: [
            `At the Fellowship tier (${cert?.name || domain.discipline}, Stage ${sequencePos} of ${sequenceTotal}), individual asset formulas are no longer enough. Senior clearinghouse operators must synthesize round-trip auction friction (20% buyer premiums and wide bid-ask spreads), 25-firm autonomous liquidity regimes (Open, Thin, Stressed, Locked), and multi-era physical survival elasticity across an entire book.`,
            `Before attempting the Capstone Desk Gate below, verify how your target position behaves under stressed liquidity on Panel Profits' Telemetry and Cross-Era Index views—confirming that unpriced grades remain explicitly null and capital-at-risk stays bounded.`,
          ],
        }
      : undefined;

  return {
    courseId: course.id,
    certId: cert?.id || course.certId || 0,
    certName: cert?.name || course.name.split("—")[0]?.trim() || "Credential",
    authority: cert?.authority || "Professional Authority",
    region: cert?.region || "Global",
    track: cert?.track || domain.discipline,
    level: course.level,
    difficultyLevel: cert?.difficultyLevel || course.level,
    title: course.name,
    trackTier,
    trackTierLabel,
    moduleCount,
    estimatedMinutes,
    scopeSummary,
    sequencePos,
    sequenceTotal,
    prerequisiteCourseId: prereq ? prereq.id : null,
    prerequisiteCourseTitle: prereq ? prereq.name : null,
    bookCitation: selectBookCitation(domain.labMode, course.level),
    labMode: domain.labMode,
    module1Finance: {
      heading: `Module I — Market Finance & Regulatory Mechanics (${stageLabel})`,
      paragraphs: [
        levelSpec.detail,
        `Within the ${cert?.name || domain.discipline} sequence, this unit focuses on ${levelSpec.topic.toLowerCase()}. Rather than memorizing isolated trivia, practitioners master how ${domain.coreConcepts.join(", ")} govern real capital risk and execution discipline.`,
      ],
      underTheHoodLabel: levelSpec.formulaLabel,
      underTheHoodFormula: levelSpec.formulaText,
    },
    module2History: selectComicHistoryModule(domain.labMode, course.level, course.name),
    module4AbilityShift: selectAbilityShift(domain.labMode, course.level),
    module5Capstone,
    gateExam: buildGateProblem(course.id, course.level, domain.labMode, course.name),
    prevCourseId: prevGlobal ? prevGlobal.id : null,
    prevCourseTitle: prevGlobal ? prevGlobal.name : null,
    nextCourseId: nextGlobal ? nextGlobal.id : null,
    nextCourseTitle: nextGlobal ? nextGlobal.name : null,
  };
}
