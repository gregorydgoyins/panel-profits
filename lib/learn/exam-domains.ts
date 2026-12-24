export type LabMode =
  | "COMIC_BMAX"
  | "FINRA_BOND_PARITY"
  | "CFA_TVM_NPV"
  | "WEALTH_AFTER_TAX"
  | "RISK_VAR_SHARPE";

export interface ExamDomainProfile {
  key: string;
  discipline: string;
  labMode: LabMode;
  summary: string;
  coreConcepts: string[];
  levelFocus: Record<number, { topic: string; formulaLabel: string; formulaText: string; detail: string }>;
  caseStudy: {
    title: string;
    detail: string;
    href: string;
  };
  crossAssetCallout: {
    title: string;
    detail: string;
    href: string;
  };
  quizPool: Array<{
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }>;
}

const DOMAIN_PROFILES: Record<string, ExamDomainProfile> = {
  SIE: {
    key: "SIE",
    discipline: "FINRA Securities Industry Essentials",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Capital markets structure, equity and debt instruments, primary vs. secondary trading, T+1 settlement mechanics, customer account types, and FINRA prohibited practices.",
    coreConcepts: [
      "Primary issuance (IPO/S-1) vs. secondary exchange and OTC liquidity",
      "Common equity, preferred stock, corporate bonds, and municipal debt",
      "T+1 regular-way settlement, margin vs. cash accounts, and AML/FINRA conduct",
    ],
    levelFocus: {
      1: {
        topic: "Capital Markets Structure, Equity vs. Debt & Settlement",
        formulaLabel: "Bond Current Yield & Parity",
        formulaText: "Current Yield = Annual Coupon ($) / Market Price ($)   |   T+1 Regular-Way Settlement",
        detail:
          "Foundational SIE candidates distinguish ownership claims (common/preferred shares) from creditor claims (corporate, Treasury, and municipal bonds) while mastering primary underwriting vs. secondary market execution.",
      },
      2: {
        topic: "Customer Accounts, Regulatory Oversight & Prohibited Practices",
        formulaLabel: "Reg T Initial Margin Requirement",
        formulaText: "Initial Margin = 50% of Purchase Value   |   25% Minimum Maintenance Equity",
        detail:
          "Core SIE compliance governs cash vs. margin account documentation, joint accounts (JTWROS vs. TIC), FDIC vs. SIPC coverage ($500,000 total / $250,000 cash), and strict bans on churning, front-running, and insider trading.",
      },
    },
    caseStudy: {
      title: "Exchange Order-Book & Liquidity Mechanics",
      detail:
        "Inspect live bid-ask spreads, sovereign equity tickers, and secondary-market settlement telemetry on the Equities Floor.",
      href: "/equities",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Just as SIE separates primary issuance from secondary liquidity, Panel Profits separates original print-run distribution from verified secondary-market CGC transactions.",
      href: "/equities",
    },
    quizPool: [
      {
        prompt: "Under current U.S. securities rules, what is the regular-way settlement cycle for corporate equities and bonds?",
        options: ["Trade date (T+0)", "One business day after trade date (T+1)", "Three business days after trade date (T+3)"],
        correctIndex: 1,
        explanation: "Regular-way settlement for U.S. equities, corporate bonds, and municipal securities is T+1 (one business day after trade date).",
      },
      {
        prompt: "Which regulatory body insures customer brokerage accounts against broker-dealer insolvency up to $500,000 (including $250,000 cash)?",
        options: ["FDIC", "SIPC", "Federal Reserve"],
        correctIndex: 1,
        explanation: "SIPC protects customer securities and cash up to $500,000 ($250,000 cash sublimit) in the event of a member firm's insolvency, not market loss.",
      },
    ],
  },

  SERIES_6: {
    key: "SERIES_6",
    discipline: "FINRA Investment Company & Variable Contracts (Series 6)",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Open-end mutual funds, closed-end funds, unit investment trusts (UITs), forward pricing at NAV, sales charge breakpoints, 12b-1 fees, and variable annuities.",
    coreConcepts: [
      "Forward pricing at 4:00 PM ET Net Asset Value (NAV) and Public Offering Price (POP)",
      "Share classes (A, B, C), FINRA 8.5% maximum sales charge, and Rights of Accumulation",
      "Variable annuity mortality & expense charges, accumulation units, and annuitization",
    ],
    levelFocus: {
      1: {
        topic: "Investment Company Structures & Forward Pricing",
        formulaLabel: "Mutual Fund POP & Sales Charge",
        formulaText: "POP = NAV / (1 - Sales Charge %)   |   Sales Charge % = (POP - NAV) / POP",
        detail:
          "Series 6 representatives distinguish redeemable open-end mutual fund shares priced once daily at NAV + sales load from exchange-traded closed-end funds that can trade at discounts or premiums to NAV.",
      },
      2: {
        topic: "Share Classes, Breakpoints & Variable Contracts",
        formulaLabel: "Breakpoint & 12b-1 Fee Cap",
        formulaText: "Max FINRA Front-End Load = 8.50% (with breakpoints & ROA)   |   Max 12b-1 Asset Fee = 0.75% + 0.25% Service",
        detail:
          "Share-class suitability weighs Class A front-end breakpoints and Letters of Intent (13-month window) against Class C level-load 12b-1 expenses for short vs. long holding horizons.",
      },
    },
    caseStudy: {
      title: "Benchmark Basket & Index Valuation",
      detail:
        "Compare diversified multi-seat index baskets (CE70 & PPIX 100) against single-issue assets on the Markets hub.",
      href: "/market",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Mutual fund NAV vs. closed-end market premiums mirror how Panel Profits index baskets (CE70) track constituent fair-market values without arbitrary markups.",
      href: "/market",
    },
    quizPool: [
      {
        prompt: "If an open-end mutual fund has an NAV of $19.00 and a 5.0% front-end sales charge, what is the Public Offering Price (POP)?",
        options: ["$19.95", "$20.00", "$18.05"],
        correctIndex: 1,
        explanation: "POP = NAV / (1 - Sales Charge %) = $19.00 / (1 - 0.05) = $20.00.",
      },
      {
        prompt: "Which investment company issues redeemable shares priced once daily after market close via forward pricing?",
        options: ["Closed-end management company", "Open-end management company (mutual fund)", "Real estate investment trust (REIT)"],
        correctIndex: 1,
        explanation: "Open-end mutual funds continuously issue and redeem shares at the next calculated NAV (forward pricing).",
      },
    ],
  },

  SERIES_7: {
    key: "SERIES_7",
    discipline: "FINRA General Securities Representative (Series 7)",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Full-spectrum securities representation: equity & debt underwriting, municipal GO & revenue bonds, tax-equivalent yield, options strategies, margin rules, and Reg BI suitability.",
    coreConcepts: [
      "Listed options: long/short calls & puts, bull/bear spreads, straddles, and breakevens",
      "Municipal General Obligation (GO) vs. Revenue bonds and Tax-Equivalent Yield (TEY)",
      "Reg T margin equity, short sales, DPPs, and Regulation Best Interest (Reg BI)",
    ],
    levelFocus: {
      1: {
        topic: "Equity, Corporate Debt & Municipal Bond Foundations",
        formulaLabel: "Tax-Equivalent Yield (TEY)",
        formulaText: "TEY = Municipal Bond Yield / (1 - Marginal Federal Tax Bracket)",
        detail:
          "Series 7 foundations pair corporate debt seniority (secured, debentures, subordinated) with municipal credit analysis—comparing ad valorem property-tax GO bonds against user-fee Revenue bonds.",
      },
      2: {
        topic: "Options Strategies, Spreads, Straddles & Margin Mechanics",
        formulaLabel: "Option Breakeven & Parity",
        formulaText: "Call BE = Strike + Premium   |   Put BE = Strike - Premium   |   Bull Call Spread Max Gain = ΔStrike - Net Debit",
        detail:
          "Core Series 7 mastery requires computing exact max gain, max loss, and breakeven across covered calls, protective puts, vertical debit/credit spreads, and long/short straddles alongside Reg T 50% margin calls.",
      },
      3: {
        topic: "Suitability, Underwriting Syndicates & Reg BI Execution",
        formulaLabel: "Underwriting Spread & Takedown",
        formulaText: "Gross Spread = Manager's Fee + Underwriting Fee + Selling Concession",
        detail:
          "Applied Series 7 strategy integrates firm-commitment vs. best-efforts syndicates, stabilizing bids, Rule 144 restricted stock volume limits (greater of 1% outstanding or 4-week avg volume), and Reg BI portfolio suitability.",
      },
    },
    caseStudy: {
      title: "Live Options & Derivatives Market Structure",
      detail:
        "Inspect live 30-day option chains, strike ladders, and implied-volatility regimes on Panel Profits.",
      href: "/equities",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Options parity and Reg BI suitability translate directly to Panel Profits' option chains and verified completed-sale price ladders.",
      href: "/equities",
    },
    quizPool: [
      {
        prompt: "An investor in the 32% federal tax bracket compares a 4.08% tax-free municipal bond to a corporate bond. What is the municipal bond's tax-equivalent yield?",
        options: ["5.39%", "6.00%", "2.77%"],
        correctIndex: 1,
        explanation: "TEY = 4.08% / (1 - 0.32) = 4.08% / 0.68 = 6.00%.",
      },
      {
        prompt: "An investor buys 1 XYZ Oct 50 Call at 4 and sells 1 XYZ Oct 60 Call at 1.50. What is the maximum gain per share?",
        options: ["$2.50", "$7.50", "$10.00"],
        correctIndex: 1,
        explanation: "Net debit = 4.00 - 1.50 = 2.50. Max gain = (60 - 50) - 2.50 = $7.50 per share ($750 per contract).",
      },
      {
        prompt: "Under SEC Rule 144, how long must restricted stock acquired in a private placement of a reporting company be held before resale?",
        options: ["6 months", "1 year", "90 days"],
        correctIndex: 0,
        explanation: "Rule 144 requires a 6-month holding period for reporting issuers (and 1 year for non-reporting issuers).",
      },
    ],
  },

  FINRA_SUPERVISION: {
    key: "FINRA_SUPERVISION",
    discipline: "FINRA Sales Supervisor (Series 9 / Series 10)",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Branch office and Office of Supervisory Jurisdiction (OSJ) supervision, options account approval (Series 9), trade-error handling, communications review, and FINRA Rules 3110/3120.",
    coreConcepts: [
      "Series 9: Options account approval, ROP review, and position/exercise limits",
      "Series 10: Written Supervisory Procedures (WSPs), OSJ inspections, and complaint logs",
      "Retail vs. institutional communications, outside business activities (Rule 3270), and PSTs (Rule 3280)",
    ],
    levelFocus: {
      1: {
        topic: "Supervisory Architecture & Account Approval Controls",
        formulaLabel: "Options Supervisory Timeline",
        formulaText: "15 Days from Account Approval: Return Signed Options Agreement (OCC Disclosure Prior to/At Approval)",
        detail:
          "Sales supervisors enforce written approval before a customer's first options trade, deliver the OCC Characteristics and Risks of Standardized Options document, and monitor branch trade blotters.",
      },
      2: {
        topic: "Communications, Complaints & Exception Reporting",
        formulaLabel: "FINRA Rule 4530 Reporting Window",
        formulaText: "Written Customer Complaints: Quarterly Summary (15th of Next Month)  |  Severe Events: 30 Days",
        detail:
          "Supervisors separate correspondence, retail communications (25+ retail investors in 30 days), and institutional communications while maintaining immutable audit trails for customer complaints and error accounts.",
      },
      3: {
        topic: "Margin Supervision, Concentration & Best Execution",
        formulaLabel: "Pattern Day Trader Equity Floor",
        formulaText: "PDT Minimum Equity = $25,000   |   Day-Trading Buying Power = 4 × Maintenance Excess",
        detail:
          "Applied supervision catches excessive concentration, unauthorized discretion, short-against-the-box violations, and pattern day-trading margin deficiencies before settlement.",
      },
      4: {
        topic: "OSJ Audits, AML Program & Supervisory Testing",
        formulaLabel: "FINRA Rule 3120 Annual Certification",
        formulaText: "Annual Supervisory Control Report + CEO Certification (Rule 3130)",
        detail:
          "Advanced supervisory execution designs risk-based OSJ inspection schedules, independent AML testing, and escalation protocols for private securities transactions.",
      },
    },
    caseStudy: {
      title: "Exchange Telemetry & Stress Regime Surveillance",
      detail:
        "Inspect live market regime telemetry, drawdown triggers, and compliance monitoring across Panel Profits.",
      href: "/telemetry",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "FINRA blotter surveillance parallels Panel Profits' automated market-stress halts and verified-sales provenance checks.",
      href: "/telemetry",
    },
    quizPool: [
      {
        prompt: "Within how many days of options account approval must a firm obtain the customer's signed options agreement?",
        options: ["5 business days", "15 calendar days", "30 calendar days"],
        correctIndex: 1,
        explanation: "FINRA rules require the signed customer options agreement within 15 calendar days after account approval (otherwise only closing transactions are permitted).",
      },
      {
        prompt: "Under FINRA Rule 2210, communication sent to more than how many retail investors within a 30-calendar-day period is classified as retail communication?",
        options: ["10 retail investors", "25 retail investors", "50 retail investors"],
        correctIndex: 1,
        explanation: "Written or electronic communications distributed to more than 25 retail investors within any 30-calendar-day period are retail communications.",
      },
    ],
  },

  FINRA_PRINCIPAL: {
    key: "FINRA_PRINCIPAL",
    discipline: "FINRA General Securities Principal & FINOP (Series 24 / Series 27)",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Broker-dealer capital adequacy (SEC Rule 15c3-1), customer reserve protection (Rule 15c3-3), Reg M anti-manipulation, research independence, and firm-wide principal oversight.",
    coreConcepts: [
      "SEC Rule 15c3-1 Net Capital haircuts and Aggregate Indebtedness (15:1 ratio)",
      "SEC Rule 15c3-3 Customer Reserve Formula and possession/control",
      "Reg M restricted periods, research analyst quiet periods, and FINRA Rule 5110",
    ],
    levelFocus: {
      1: {
        topic: "Principal Governance, Registration & Syndicate Rules",
        formulaLabel: "Reg M Restricted Period",
        formulaText: "1 or 5 Business Days Pre-Pricing (Based on ADTV & Public Float) Until Distribution Completes",
        detail:
          "General Securities Principals oversee firm registration (Form BD), underwriting fairness under FINRA Rule 5110, and Reg M restrictions preventing syndicate members from bidding during distribution.",
      },
      2: {
        topic: "Net Capital Rule (15c3-1) & Customer Protection (15c3-3)",
        formulaLabel: "Aggregate Indebtedness Standard",
        formulaText: "Max AI : Net Capital = 15 : 1 (8:1 First 12 Months)   |   Early Warning at 12 : 1",
        detail:
          "FINOPs and Principals compute Net Capital by deducting non-allowable assets (furniture, unsecured receivables) and applying security haircuts (typically 15% on equities) to liquid net worth.",
      },
      3: {
        topic: "Market Making, Reg NMS & Research Conflicts",
        formulaLabel: "Alternative Net Capital Standard",
        formulaText: "Greater of $250,000 or 2% of Aggregate Debit Items (Early Warning at 5%)",
        detail:
          "Applied principal oversight enforces information barriers between investment banking and equity research, quiet periods, and firm-wide market-maker exposure limits.",
      },
      4: {
        topic: "FOCUS Reporting, Custody & Contingency Liquidation",
        formulaLabel: "Rule 15c3-3 Reserve Deposit",
        formulaText: "Reserve Deposit = 105% of Excess Customer Credits Over Customer Debits",
        detail:
          "Advanced FINOP execution reconciles weekly Reserve Formula computations, FOCUS Part II/IIA filings, and subordinated loan approvals.",
      },
      5: {
        topic: "Full Principal Exam Simulation & Regulatory Escalation",
        formulaLabel: "SEC Rule 17a-11 Early Warning",
        formulaText: "Same-Day Notice if Net Capital Falls Below 120% of Required Minimum or AI Exceeds 12:1",
        detail:
          "Exam-simulation scenarios test rapid diagnosis of net-capital breaches, Rule 17a-11 telegraphic notices, and syndicate stabilization compliance.",
      },
    },
    caseStudy: {
      title: "Exchange Capital & Reserve Telemetry",
      detail:
        "Review liquidity ratios, market-stress indicators, and institutional risk controls across Panel Profits.",
      href: "/analytics",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Net-capital haircuts mirror how Panel Profits discounts illiquid or ungraded collectibles relative to verified 9.8 benchmark reserves.",
      href: "/analytics",
    },
    quizPool: [
      {
        prompt: "Under SEC Rule 15c3-1 (Aggregate Indebtedness method), what is the standard maximum ratio of Aggregate Indebtedness to Net Capital for an established broker-dealer?",
        options: ["8 to 1", "12 to 1", "15 to 1"],
        correctIndex: 2,
        explanation: "Established firms under the AI standard may not exceed 15:1 AI-to-Net-Capital (8:1 during the first 12 months, with early warning at 12:1).",
      },
      {
        prompt: "Which rule governs the segregation of fully paid customer securities and weekly Special Reserve Bank Account computations?",
        options: ["SEC Rule 15c3-3", "SEC Rule 10b-5", "FINRA Rule 2111"],
        correctIndex: 0,
        explanation: "SEC Rule 15c3-3 (Customer Protection Rule) mandates possession/control of fully paid securities and the Customer Reserve Formula.",
      },
    ],
  },

  SERIES_57: {
    key: "SERIES_57",
    discipline: "FINRA Securities Trader (Series 57)",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Equity & OTC market-making, Reg NMS Rule 611 (Order Protection), Reg SHO short-sale locate/close-out rules, limit-order display, and CAT/OATS reporting.",
    coreConcepts: [
      "NBBO quote obligation, locked/crossed market prohibitions, and Manning Rule (Rule 5320)",
      "Reg SHO Rule 203 locate requirement, Rule 204 T+3/T+4 close-out, and Rule 201 circuit breaker",
      "Reg NMS sub-penny pricing rules and dark-pool / ATS execution quality (Rule 605/606)",
    ],
    levelFocus: {
      1: {
        topic: "Quote Obligations, NBBO & Order Types",
        formulaLabel: "Reg NMS Minimum Tick Size",
        formulaText: "Stocks ≥ $1.00: $0.01 Minimum Increment   |   Stocks < $1.00: $0.0001 Minimum Increment",
        detail:
          "Securities traders master two-sided firm quotes, limit-order display (Rule 604), and FINRA Rule 5320 (Manning), which prohibits trading ahead of customer limit orders.",
      },
      2: {
        topic: "Reg SHO Short Selling & Circuit Breakers",
        formulaLabel: "Reg SHO Rule 201 Trigger",
        formulaText: "10% Intraday Drop from Prior Close → Alternative Uptick Rule Active Remainder of Day + Next Day",
        detail:
          "Core trader execution enforces affirmative locate requirements before shorting, threshold-security close-outs, and Rule 201 short-sale price tests.",
      },
      3: {
        topic: "ATS Routing, Algorithmic Execution & Market Access",
        formulaLabel: "SEC Rule 15c3-5 Market Access",
        formulaText: "Pre-Trade Credit & Erroneous-Order Controls Required Before Sponsored Exchange Access",
        detail:
          "Applied trading strategy balances VWAP/TWAP execution, ISO (Intermarket Sweep Order) routing, and pre-trade fat-finger risk filters.",
      },
      4: {
        topic: "Trade Reporting (TRF/ORF) & CAT Audit Compliance",
        formulaLabel: "TRF Reporting Window",
        formulaText: "Within 10 Seconds of Execution During Market Hours (8:00 AM – 8:00 PM ET)",
        detail:
          "Advanced desk execution maintains 10-second Trade Reporting Facility (TRF) compliance, Consolidated Audit Trail (CAT) clock synchronization, and Reg NMS Rule 605/606 disclosures.",
      },
    },
    caseStudy: {
      title: "Equities Floor Order-Book & Tick Telemetry",
      detail:
        "Inspect live bid-ask execution and equity floor price discovery on Panel Profits.",
      href: "/equities",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Reg NMS order-protection and tick-size discipline inform how Panel Profits prevents thin-book stale quotes from distorting collectible index levels.",
      href: "/equities",
    },
    quizPool: [
      {
        prompt: "Under FINRA trade reporting rules, within how many seconds must a regular-hours OTC equity execution be reported to a TRF?",
        options: ["10 seconds", "30 seconds", "90 seconds"],
        correctIndex: 0,
        explanation: "Executions during normal TRF operating hours must be reported as soon as practicable, and no later than 10 seconds after execution.",
      },
      {
        prompt: "What price decline from the prior day's close triggers the Reg SHO Rule 201 short-sale circuit breaker?",
        options: ["5% or more", "10% or more", "20% or more"],
        correctIndex: 1,
        explanation: "Reg SHO Rule 201 triggers when a covered security declines 10% or more from the prior regular-session closing price.",
      },
    ],
  },

  NASAA_FIDUCIARY: {
    key: "NASAA_FIDUCIARY",
    discipline: "NASAA State Law & Fiduciary Advisory (Series 63 / 65 / 66)",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Uniform Securities Act (USA), Investment Advisers Act of 1940, fiduciary standard vs. suitability, state Administrator authority, Form ADV disclosures, and custody rules.",
    coreConcepts: [
      "Registration of Broker-Dealers, Agents, Investment Advisers (IAs), and IARs",
      "Federal Covered Advisers ($110M+ AUM threshold) vs. State-Registered Advisers",
      "Fiduciary duty, Form ADV Part 2A/2B brochure delivery, soft-dollar safe harbor (28(e)), and custody",
    ],
    levelFocus: {
      1: {
        topic: "Uniform Securities Act Definitions & State Jurisdiction",
        formulaLabel: "Federal Covered Adviser Threshold",
        formulaText: "≥ $110M AUM: SEC Registration Required   |   $100M–$110M Buffer   |   < $100M: State Registration",
        detail:
          "NASAA candidates separate state vs. federal jurisdiction, define 'security' under the Howey Test, and identify exempt securities vs. exempt transactions.",
      },
      2: {
        topic: "Fiduciary Duty, Form ADV & Prohibited Advisory Practices",
        formulaLabel: "Form ADV Brochure Delivery",
        formulaText: "Deliver at or Before Contract Signing (or 48h Prior with 5-Day Penalty-Free Cancellation Right)",
        detail:
          "Core advisory law mandates full conflict disclosure (agency cross transactions, principal trades, performance fees for qualified clients), custody audits, and Section 28(e) soft-dollar compliance.",
      },
      3: {
        topic: "Client Recommendations, Ethics & Enforcement Remedies",
        formulaLabel: "Statute of Limitations (USA Civil Liability)",
        formulaText: "Earlier of 3 Years from Violation or 2 Years from Discovery",
        detail:
          "Applied fiduciary planning integrates client tax, liquidity, and risk profiles with state Administrator cease-and-desist powers and civil rescission remedies.",
      },
    },
    caseStudy: {
      title: "Fiduciary Portfolio Underwriting & Audit",
      detail:
        "Review transparent cost-basis, valuation provenance, and portfolio risk analytics on Panel Profits.",
      href: "/analytics",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Fiduciary disclosure standards require separating verified transaction evidence from unverified estimates—the core rule behind Panel Profits' valuation ladder.",
      href: "/analytics",
    },
    quizPool: [
      {
        prompt: "Under the Uniform Securities Act, what is the civil statute of limitations for a purchaser seeking rescission of an unlawful sale?",
        options: ["1 year from trade date", "Earlier of 3 years from violation or 2 years from discovery", "5 years from violation"],
        correctIndex: 1,
        explanation: "The Uniform Securities Act sets civil liability limitation at the earlier of 3 years after the violation or 2 years after discovery.",
      },
      {
        prompt: "At what AUM level is an investment adviser generally required to register with the SEC rather than state securities administrators?",
        options: ["$25 million", "$110 million", "$500 million"],
        correctIndex: 1,
        explanation: "Under Dodd-Frank, investment advisers with $110 million or more in regulatory AUM must register with the SEC (with a $100M–$110M buffer zone).",
      },
    ],
  },

  FINRA_IB_PRIVATE: {
    key: "FINRA_IB_PRIVATE",
    discipline: "FINRA Investment Banking & Private Placements (Series 79 / 82)",
    labMode: "CFA_TVM_NPV",
    summary:
      "M&A advisory, DCF & comparable-company valuation (EV/EBITDA), public underwriting (S-1/424B), Regulation D private placements (506(b)/506(c)), and Rule 144A QIBs.",
    coreConcepts: [
      "Enterprise Value (EV = Equity + Debt - Cash) and WACC / DCF terminal multiples",
      "Reg D Rule 506(b) (35 non-accredited cap, no general solicitation) vs. 506(c) (verified accredited only)",
      "Fairness opinions (FINRA Rule 5150), tender offers (20 business days), and Rule 144A QIBs ($100M+)",
    ],
    levelFocus: {
      1: {
        topic: "Private Placements (Reg D) & Capital Raising Foundations",
        formulaLabel: "Rule 144A QIB Threshold",
        formulaText: "Qualified Institutional Buyer (QIB) ≥ $100M Invested in Unaffiliated Securities",
        detail:
          "Candidates distinguish public SEC registration from Reg D exemptions, Reg S offshore offerings, and Rule 144A institutional resales.",
      },
      2: {
        topic: "Enterprise Value, Multiples & Financial Modeling",
        formulaLabel: "Enterprise Value Identity",
        formulaText: "EV = Market Cap + Total Debt + Preferred + Minority Interest - Cash & Marketable Securities",
        detail:
          "Core valuation separates equity multiples (P/E) from capital-structure-neutral enterprise multiples (EV/EBITDA, EV/Revenue) and unlevered Free Cash Flow.",
      },
      3: {
        topic: "M&A Structuring, Tender Offers & Fairness Opinions",
        formulaLabel: "Tender Offer Minimum Window",
        formulaText: "20 Business Days Open   |   10 Business Days Extension on Price/Quantity Change",
        detail:
          "Applied banking execution models accretion/dilution in stock-for-stock mergers, Hart-Scott-Rodino antitrust filings, and FINRA Rule 5150 fairness opinion disclosures.",
      },
      4: {
        topic: "Restructuring, LBO Returns & Cross-Border Deals",
        formulaLabel: "LBO Cash-on-Cash & IRR",
        formulaText: "Equity Value_exit = (EBITDA_exit × Exit Multiple) - Remaining Net Debt",
        detail:
          "Advanced execution evaluates debt-tranche waterfalls, DIP financing in Chapter 11 restructurings, and leveraged buyout IRR sensitivity.",
      },
    },
    caseStudy: {
      title: "Institutional Asset Valuation & Multiples",
      detail:
        "Examine how Panel Profits prices benchmark equity seats and underlying cash/scarcity multiples.",
      href: "/equities",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Comparable-multiple discipline in M&A directly parallels how Panel Profits benchmarks sibling comic editions and index constituents.",
      href: "/equities",
    },
    quizPool: [
      {
        prompt: "Under SEC Regulation D Rule 506(c), what is required if an issuer engages in general solicitation?",
        options: [
          "At most 35 sophisticated non-accredited investors may participate",
          "All purchasers must be accredited investors with reasonable verification steps",
          "The offering is capped at $5 million",
        ],
        correctIndex: 1,
        explanation: "Rule 506(c) permits general solicitation only if all purchasers are accredited investors and the issuer takes reasonable steps to verify their status.",
      },
      {
        prompt: "Which valuation metric is independent of a company's debt-to-equity capital structure?",
        options: ["Price-to-Earnings (P/E)", "EV / EBITDA", "Dividend Yield"],
        correctIndex: 1,
        explanation: "Enterprise Value to EBITDA measures total firm value relative to pre-interest operating cash flow, remaining capital-structure neutral.",
      },
    ],
  },

  SERIES_99: {
    key: "SERIES_99",
    discipline: "FINRA Operations Professional (Series 99)",
    labMode: "FINRA_BOND_PARITY",
    summary:
      "Trade clearing and settlement (NSCC/DTC), ACATS account transfers, corporate action processing, books and records (Rules 17a-3/17a-4), and AML/OFAC controls.",
    coreConcepts: [
      "NSCC Continuous Net Settlement (CNS) and DTC book-entry delivery",
      "ACATS timeline: 1 business day validation, 3 business days transfer completion",
      "SEC Rule 17a-4 (WORM/audit-trail retention: 6 years, first 2 years easily accessible)",
    ],
    levelFocus: {
      1: {
        topic: "Clearing, Settlement & Corporate Actions",
        formulaLabel: "ACATS Standard Transfer Window",
        formulaText: "1 Business Day Validation + 3 Business Days Delivery = 4 Business Days Total",
        detail:
          "Operations professionals manage clearinghouse netting, ex-dividend date mechanics (same day as record date under T+1), and fail-to-deliver resolution.",
      },
      2: {
        topic: "Books & Records, Reconciliation & AML Controls",
        formulaLabel: "SEC Rule 17a-4 Retention",
        formulaText: "Blotters & Ledgers: 6 Years (2 Years Easily Accessible)   |   Trade Tickets & Comms: 3 Years",
        detail:
          "Core operations compliance enforces immutable audit trails, daily bank/box reconciliations, SAR filings ($5,000+ suspicious activity within 30 days), and OFAC sanctions screening.",
      },
    },
    caseStudy: {
      title: "Verified Sales Ledger & Settlement Integrity",
      detail:
        "Inspect verified transaction logs, timestamps, and venue provenance on Panel Profits.",
      href: "/analytics",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Immutable ledger retention under Rule 17a-4 mirrors Panel Profits' SHA-256 manifest verification and timestamped verified-sales audit trail.",
      href: "/analytics",
    },
    quizPool: [
      {
        prompt: "Under SEC Rule 17a-4, how long must broker-dealer trade blotters and general ledgers be preserved?",
        options: ["3 years", "6 years (first 2 years easily accessible)", "10 years"],
        correctIndex: 1,
        explanation: "Rule 17a-4 requires 6-year retention for blotters, general ledgers, and customer account records (with the first 2 years in an easily accessible place).",
      },
      {
        prompt: "Under FINRA Rule 11870 (ACATS), how many business days does the carrying firm have to validate a customer account transfer instruction?",
        options: ["1 business day", "3 business days", "5 business days"],
        correctIndex: 0,
        explanation: "The carrying member must validate or take exception to an ACATS transfer instruction within 1 business day, then complete delivery within 3 business days.",
      },
    ],
  },

  CFA_ANALYSIS: {
    key: "CFA_ANALYSIS",
    discipline: "CFA Institute Investment Analysis & CIPM Performance",
    labMode: "CFA_TVM_NPV",
    summary:
      "Time value of money, financial statement analysis, equity & fixed-income valuation, derivatives pricing, portfolio management, Brinson attribution, and GIPS compliance.",
    coreConcepts: [
      "Discounted cash flow (NPV, IRR, EAR) and DuPont ROE decomposition",
      "Fixed-income modified duration, convexity, and credit spread modeling",
      "CAPM, multi-factor APT, Black-Scholes-Merton, and Brinson-Hood-Beebee attribution",
    ],
    levelFocus: {
      1: {
        topic: "Quantitative Methods, TVM & Financial Statement Analysis",
        formulaLabel: "Present Value & Effective Annual Rate",
        formulaText: "PV = FV / (1 + r)^n   |   EAR = (1 + i / m)^m - 1",
        detail:
          "Level 1 establishes discounted cash flow math, hypothesis testing, DuPont ROE decomposition (Net Margin × Asset Turnover × Leverage), and duration-based bond sensitivity.",
      },
      2: {
        topic: "Asset Valuation: FCFF/FCFE, Residual Income & Derivatives",
        formulaLabel: "Free Cash Flow to Firm (FCFF)",
        formulaText: "FCFF = EBIT(1 - t) + Dep - CapEx - ΔNWC   |   Firm Value = Σ FCFF_t / (1 + WACC)^t",
        detail:
          "Core valuation transitions from accounting earnings to economic cash flows (FCFF/FCFE), binomial option trees, and no-arbitrage forward pricing.",
      },
      3: {
        topic: "Portfolio Management, IPS Construction & Asset Allocation",
        formulaLabel: "CAPM & Sharpe Ratio",
        formulaText: "E(R_i) = R_f + β_i × (E(R_m) - R_f)   |   Sharpe = (R_p - R_f) / σ_p",
        detail:
          "Applied portfolio strategy aligns risk tolerance, liquidity constraints, and tax/horizon objectives into mean-variance and liability-driven allocations.",
      },
      4: {
        topic: "Performance Attribution (Brinson) & Execution Shortfall",
        formulaLabel: "Brinson Allocation & Selection Effects",
        formulaText: "Allocation = Σ (w_p,i - w_b,i)(R_b,i - R_b)   |   Selection = Σ w_b,i(R_p,i - R_b,i)",
        detail:
          "Advanced institutional analysis decomposes active return into sector allocation, security selection, and implementation shortfall.",
      },
      5: {
        topic: "CFA / CIPM Full Case Vignette & GIPS Verification",
        formulaLabel: "Time-Weighted Return (TWR)",
        formulaText: "TWR = [(1 + R_1)(1 + R_2)...(1 + R_n)] - 1   (Eliminates External Cash-Flow Distortion)",
        detail:
          "Exam-simulation vignettes integrate ethics, GIPS composite rules, multi-currency attribution, and institutional risk budgeting.",
      },
    },
    caseStudy: {
      title: "CE70 Benchmark Attribution & Risk Telemetry",
      detail:
        "Inspect index performance, cross-era valuation ratios, and live volatility metrics on Panel Profits.",
      href: "/market",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "CFA time-weighted return and Brinson attribution principles govern how Panel Profits tracks index performance across publishing eras without cash-flow distortion.",
      href: "/market",
    },
    quizPool: [
      {
        prompt: "In DuPont analysis, which three components multiply together to produce Return on Equity (ROE)?",
        options: [
          "Gross Margin × Current Ratio × Debt-to-Equity",
          "Net Profit Margin × Total Asset Turnover × Financial Leverage",
          "Operating Margin × Inventory Turnover × Tax Rate",
        ],
        correctIndex: 1,
        explanation: "3-step DuPont ROE = (Net Income / Sales) × (Sales / Assets) × (Assets / Equity).",
      },
      {
        prompt: "Why do GIPS standards require Time-Weighted Return (TWR) rather than Money-Weighted Return (IRR) for manager comparison?",
        options: [
          "TWR removes the timing distortion of client external cash inflows and outflows",
          "TWR always produces a higher return than IRR",
          "TWR ignores dividend and coupon income",
        ],
        correctIndex: 0,
        explanation: "Managers rarely control when clients deposit or withdraw cash; TWR neutralizes external cash-flow timing.",
      },
      {
        prompt: "If a bond has a Modified Duration of 6.5 and yields rise by 50 bps (0.50%), what is the approximate linear price change?",
        options: ["-3.25%", "+3.25%", "-6.50%"],
        correctIndex: 0,
        explanation: "ΔP / P ≈ -ModDur × Δy = -6.5 × (+0.0050) = -3.25%.",
      },
    ],
  },

  WEALTH_PLANNING: {
    key: "WEALTH_PLANNING",
    discipline: "Wealth, Tax, Retirement & Estate Planning (CFP / ChFC / CLU / RICP)",
    labMode: "WEALTH_AFTER_TAX",
    summary:
      "Comprehensive fiduciary financial planning: after-tax real returns, retirement distribution sequencing (RMDs/Roth), estate & trust structures, and insurance risk transfer.",
    coreConcepts: [
      "After-tax real return optimization and asset location (taxable vs. tax-deferred vs. Roth)",
      "Sequence-of-returns risk, safe withdrawal rates, and Required Minimum Distributions (RMDs)",
      "Grantor trusts, step-up in basis (IRC §1014), and life/disability risk underwriting",
    ],
    levelFocus: {
      1: {
        topic: "Cash Flow, Tax Brackets & After-Tax Real Yield",
        formulaLabel: "After-Tax Real Return (Fisher)",
        formulaText: "r_after,real = [(1 + r_pre × (1 - t)) / (1 + π)] - 1",
        detail:
          "Foundational wealth planning evaluates household liquidity ratios (3–6 months emergency reserve), marginal vs. effective tax rates, and inflation-adjusted compounding.",
      },
      2: {
        topic: "Retirement Income Sequencing & Social Security Optimization",
        formulaLabel: "Tax-Adjusted Withdrawal Order",
        formulaText: "Taxable Gains (LTCG 0%/15%/20%) → Tax-Deferred (Ordinary) → Tax-Free (Roth)",
        detail:
          "Core RICP/CFP strategy coordinates Social Security delayed retirement credits (+8%/year from FRA to 70), Roth conversions in low-bracket years, and sequence-risk buffers.",
      },
      3: {
        topic: "Estate Planning, Trusts & Insurance Risk Transfer",
        formulaLabel: "Capital Needs & Step-Up Basis",
        formulaText: "Inherited Basis = Fair Market Value at Date of Death (IRC §1014)",
        detail:
          "Applied CLU/ChFC execution contrasts revocable living trusts (probate avoidance) with irrevocable ILITs/GRATs (estate-tax removal) and human-life-value insurance sizing.",
      },
      4: {
        topic: "Fiduciary Case Integration & Concentrated Wealth",
        formulaLabel: "Net Unrealized Appreciation (NUA)",
        formulaText: "Cost Basis Taxed at Ordinary Rate  |  Appreciation Taxed at Long-Term Capital Gains Rate",
        detail:
          "Advanced planning solves multi-generational wealth transfer, charitable remainder trusts (CRTs), and tax-loss harvesting on concentrated equity holdings.",
      },
    },
    caseStudy: {
      title: "Portfolio Scarcity & Tax-Lot Tracking",
      detail:
        "Inspect cost-basis tracking, unrealized gains, and concentration risk in your Panel Profits Portfolio.",
      href: "/collection",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Just as estate planning tracks cost basis and IRC §1014 step-ups, Panel Profits separates raw cost basis from verified fair-market valuation across holdings.",
      href: "/collection",
    },
    quizPool: [
      {
        prompt: "Under IRC §1014, what tax basis does a beneficiary generally receive for appreciated capital assets inherited at death?",
        options: [
          "The decedent's original purchase cost basis",
          "Fair market value on the decedent's date of death (step-up in basis)",
          "Zero basis",
        ],
        correctIndex: 1,
        explanation: "IRC §1014 generally resets inherited capital assets to their fair market value as of the date of death (or alternate valuation date).",
      },
      {
        prompt: "What is the primary financial threat when a retiree experiences steep market losses during the first 3–5 years of portfolio withdrawals?",
        options: ["Reinvestment rate risk", "Sequence-of-returns risk", "Call risk"],
        correctIndex: 1,
        explanation: "Sequence-of-returns risk occurs when early negative returns combine with fixed withdrawals, permanently depleting capital.",
      },
    ],
  },

  QUANT_RISK: {
    key: "QUANT_RISK",
    discipline: "Quantitative Risk Management (FRM / PRM)",
    labMode: "RISK_VAR_SHARPE",
    summary:
      "Parametric, historical, and Monte Carlo Value at Risk (VaR), Expected Shortfall (ES), GARCH/EWMA volatility, credit PD/LGD/EAD modeling, and Basel stress testing.",
    coreConcepts: [
      "Value at Risk (VaR) and coherent Expected Shortfall (ES / CVaR)",
      "Time-varying volatility: EWMA (λ = 0.94) and GARCH(1,1) mean reversion",
      "Credit risk (EL = PD × LGD × EAD), Merton distance-to-default, and liquidity-adjusted VaR",
    ],
    levelFocus: {
      1: {
        topic: "Probability Distributions, Volatility & Parametric VaR",
        formulaLabel: "Parametric 99% 1-Day VaR",
        formulaText: "VaR_99%,1d = Portfolio Value × 2.326 × (σ_annual / √252)",
        detail:
          "Level 1 risk foundations quantify return distributions, fat tails (excess kurtosis), confidence quantiles (95% z=1.645, 99% z=2.326), and square-root-of-time scaling.",
      },
      2: {
        topic: "Expected Shortfall, EWMA & Copula Dependence",
        formulaLabel: "EWMA Variance Updating",
        formulaText: "σ_t² = λ × σ_(t-1)² + (1 - λ) × r_(t-1)²   (RiskMetrics λ = 0.94)",
        detail:
          "Core risk modeling addresses VaR's subadditivity failure with Expected Shortfall and captures volatility clustering and tail-dependence spikes during market stress.",
      },
      3: {
        topic: "Credit Risk (PD, LGD, EAD) & Counterparty Exposure",
        formulaLabel: "Expected Credit Loss",
        formulaText: "EL = PD × LGD × EAD   |   Unexpected Loss Requires Economic Capital Buffer",
        detail:
          "Applied credit risk models Credit Valuation Adjustment (CVA), wrong-way risk, and Merton structural default probabilities.",
      },
      4: {
        topic: "Liquidity-Adjusted VaR, Operational Risk & Stress Testing",
        formulaLabel: "Liquidity-Adjusted VaR (LVaR)",
        formulaText: "LVaR = VaR + 0.5 × Portfolio × (μ_spread + k × σ_spread)",
        detail:
          "Advanced execution incorporates endogenous bid-ask spread widening during forced liquidations and reverse stress-testing.",
      },
      5: {
        topic: "Enterprise Risk Governance & Basel Capital Simulation",
        formulaLabel: "Basel Traffic-Light Backtest",
        formulaText: "Green Zone: 0–4 Exceptions in 250 Days at 99% VaR   |   Red Zone: 10+ Exceptions",
        detail:
          "Exam-simulation scenarios validate 250-day VaR backtests, Kupiec POF tests, and capital-adequacy governance.",
      },
    },
    caseStudy: {
      title: "Live Drawdown, Stress & Volatility Regimes",
      detail:
        "Inspect live market stress scores, drawdown regimes, and index volatility telemetry on Panel Profits.",
      href: "/telemetry",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Liquidity-adjusted VaR directly explains why Panel Profits widens risk haircuts on thin-float collectibles compared to high-velocity Blue-Chip issues.",
      href: "/telemetry",
    },
    quizPool: [
      {
        prompt: "Why is Expected Shortfall (ES) considered a coherent risk measure whereas Value at Risk (VaR) is not?",
        options: [
          "ES satisfies subadditivity (diversification never increases measured risk)",
          "VaR always overestimates tail losses",
          "ES ignores returns beyond the confidence threshold",
        ],
        correctIndex: 0,
        explanation: "VaR can violate subadditivity for skewed/fat-tailed portfolios, whereas Expected Shortfall averages losses beyond the VaR threshold and is always coherent.",
      },
      {
        prompt: "In RiskMetrics EWMA daily variance estimation, what decay factor λ is standard for daily equity series?",
        options: ["0.50", "0.94", "0.999"],
        correctIndex: 1,
        explanation: "RiskMetrics popularized λ = 0.94 for daily return variance updates, placing 6% weight on the latest squared return.",
      },
    ],
  },

  ALTERNATIVES_CAIA: {
    key: "ALTERNATIVES_CAIA",
    discipline: "Alternative Investments & Institutional Allocation (CAIA / CIMA)",
    labMode: "CFA_TVM_NPV",
    summary:
      "Private equity J-curve and DPI/TVPI multiples, hedge fund alpha-beta separation, real assets, commodities roll yield, and endowment illiquidity-premium budgeting.",
    coreConcepts: [
      "Private Equity performance: IRR, DPI (Distributed/Paid-In), RVPI, and TVPI",
      "Hedge fund strategies: Long/Short Equity, Global Macro, Merger Arb, and Convertible Arb",
      "Commodity futures backwardation (positive roll yield) vs. contango",
    ],
    levelFocus: {
      1: {
        topic: "Alternative Asset Taxonomy & Illiquidity Premia",
        formulaLabel: "Total Value to Paid-In (TVPI)",
        formulaText: "TVPI = (Cumulative Distributions + Residual NAV) / Paid-In Capital = DPI + RVPI",
        detail:
          "Foundational alternative analysis separates true economic alpha from illiquidity premia, stale-pricing smoothing, and survivorship bias in private databases.",
      },
      2: {
        topic: "Hedge Funds, Commodities & Structured Credit",
        formulaLabel: "Futures Basis & Roll Yield",
        formulaText: "Roll Yield > 0 in Backwardation (Spot > Futures)   |   < 0 in Contango",
        detail:
          "Core CAIA/CIMA evaluation models convenience yield in commodities, hurdle rates with high-water marks in hedge funds, and CLO tranche subordination.",
      },
      3: {
        topic: "Endowment Portfolio Construction & Risk Factor Parity",
        formulaLabel: "Unsmoothed Return Volatility",
        formulaText: "σ_true = σ_reported × √((1 + ρ_1) / (1 - ρ_1))",
        detail:
          "Applied allocation unsmooths appraised private returns (removing autocorrelation) before running mean-variance optimization.",
      },
      4: {
        topic: "Due Diligence, Fee Drag & Manager Selection",
        formulaLabel: "2-and-20 Incentive Net Return",
        formulaText: "Net Return = Gross - Mgmt Fee - max(0, Incentive % × (Gross - Mgmt - Hurdle))",
        detail:
          "Advanced governance detects style drift, operational red flags, and asymmetric fee drag across fund-of-funds structures.",
      },
      5: {
        topic: "Institutional Alternative Mandate Simulation",
        formulaLabel: "Endowment Spending Rule",
        formulaText: "Annual Spend = 4%–5% of 12-Quarter Trailing Average Endowment NAV",
        detail:
          "Exam-simulation cases integrate pacing models for private equity capital calls with public-market rebalancing.",
      },
    },
    caseStudy: {
      title: "Collectibles as an Alternative Asset Class",
      detail:
        "Inspect Panel Profits' 16 asset surfaces, index seats, and illiquidity-adjusted scarcity scoring.",
      href: "/assets",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Unsmoothing appraised returns and avoiding survivorship bias are the exact quantitative principles powering Panel Profits' verified-sale ledger.",
      href: "/assets",
    },
    quizPool: [
      {
        prompt: "In private equity fund reporting, what does DPI (Distributed to Paid-In Capital) measure?",
        options: [
          "Realized cash distributions returned to LPs divided by capital contributed",
          "Unrealized paper NAV divided by committed capital",
          "Gross management fees charged over the fund life",
        ],
        correctIndex: 0,
        explanation: "DPI measures realized cash-on-cash distributions actually returned to investors relative to paid-in capital.",
      },
      {
        prompt: "When a commodity futures curve is in backwardation (near-month futures trade above longer-dated futures), rolling long contracts forward generates:",
        options: ["Negative roll yield", "Positive roll yield", "Zero basis"],
        correctIndex: 1,
        explanation: "In backwardation, selling expiring higher-priced contracts and buying lower-priced deferred contracts generates positive roll yield.",
      },
    ],
  },

  ACCOUNTING_AUDIT: {
    key: "ACCOUNTING_AUDIT",
    discipline: "Financial Accounting, Audit & Reporting (CPA / CA / ACCA)",
    labMode: "CFA_TVM_NPV",
    summary:
      "US GAAP & IFRS financial reporting, ASC 606 revenue recognition, ASC 842 lease capitalization, deferred taxes, audit materiality, and cash-flow reconciliation.",
    coreConcepts: [
      "Five-step ASC 606 / IFRS 15 revenue recognition and matching principle",
      "Balance-sheet lease capitalization (ROU Asset & Lease Liability) and deferred tax assets",
      "Audit risk model: AR = IR × CR × DR and Sarbanes-Oxley internal controls",
    ],
    levelFocus: {
      1: {
        topic: "Accounting Equations, Accruals & Revenue Recognition",
        formulaLabel: "Accrual-to-Cash Operating Bridge",
        formulaText: "CFO = Net Income + Non-Cash Charges - ΔWorking Capital Assets + ΔWorking Capital Liabilities",
        detail:
          "Foundational accounting enforces accrual matching, ASC 606 performance-obligation timing, and strict separation of operating vs. financing cash flows.",
      },
      2: {
        topic: "Leases (ASC 842), Deferred Taxes & Inventory Valuation",
        formulaLabel: "LIFO vs. FIFO Reserve Identity",
        formulaText: "FIFO Inventory = LIFO Inventory + LIFO Reserve   |   LIFO allowed under GAAP, banned under IFRS",
        detail:
          "Core reporting reconciles GAAP vs. IFRS divergences (LIFO prohibition, impairment reversals, development-cost capitalization) and deferred tax liabilities.",
      },
      3: {
        topic: "Audit Risk, Materiality & Internal Controls",
        formulaLabel: "Audit Risk Model",
        formulaText: "Audit Risk (AR) = Inherent Risk (IR) × Control Risk (CR) × Detection Risk (DR)",
        detail:
          "Applied audit planning calibrates substantive testing sample sizes inversely to detection risk when internal controls are weak.",
      },
      4: {
        topic: "Consolidations, Goodwill Impairment & Forensic Red Flags",
        formulaLabel: "Goodwill on Acquisition",
        formulaText: "Goodwill = Purchase Consideration - Fair Value of Identifiable Net Assets",
        detail:
          "Advanced reporting tests acquisition-method consolidation, non-controlling interests, and Beneish M-Score earnings-manipulation signals.",
      },
    },
    caseStudy: {
      title: "Verified Provenance & Audit Trail Architecture",
      detail:
        "Inspect how Panel Profits separates verified ledger prices from unverified estimates.",
      href: "/methodology",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Audit materiality and fair-value hierarchy (Level 1/2/3 inputs) govern how Panel Profits tiers verified sales above unverified guide prices.",
      href: "/methodology",
    },
    quizPool: [
      {
        prompt: "Under the Audit Risk Model (AR = IR × CR × DR), if Inherent Risk and Control Risk are assessed as high, how must the auditor adjust Detection Risk?",
        options: [
          "Increase Detection Risk by reducing substantive testing",
          "Decrease Detection Risk by performing more rigorous substantive testing",
          "Leave Detection Risk unchanged",
        ],
        correctIndex: 1,
        explanation: "To keep overall Audit Risk acceptably low when IR and CR are high, the auditor must lower Detection Risk via stronger substantive procedures.",
      },
      {
        prompt: "Which inventory costing method is permitted under US GAAP but prohibited under IFRS?",
        options: ["FIFO", "Weighted Average", "LIFO"],
        correctIndex: 2,
        explanation: "IFRS (IAS 2) prohibits LIFO, whereas US GAAP permits LIFO with LIFO-reserve footnote disclosure.",
      },
    ],
  },

  ESG_CLIMATE: {
    key: "ESG_CLIMATE",
    discipline: "ESG Investing & Climate Risk Analytics (ESG / SCR)",
    labMode: "RISK_VAR_SHARPE",
    summary:
      "GHG Protocol Scope 1, 2 & 3 emissions, double materiality, TCFD/ISSB physical vs. transition climate risks, green bond frameworks, and ESG integration.",
    coreConcepts: [
      "Scope 1 (direct), Scope 2 (purchased energy), and Scope 3 (value-chain) emissions",
      "Physical risk (acute/chronic weather) vs. Transition risk (carbon pricing, stranded assets)",
      "Weighted Average Carbon Intensity (WACI) and ICMA Green Bond Principles",
    ],
    levelFocus: {
      1: {
        topic: "ESG Materiality & GHG Emissions Accounting",
        formulaLabel: "Weighted Average Carbon Intensity (WACI)",
        formulaText: "WACI = Σ (Portfolio Weight_i × (Scope 1+2 Emissions_i / Revenue_$M_i))",
        detail:
          "Candidates distinguish financial materiality (ISSB) from double materiality (CSRD) and quantify carbon intensity normalized by revenue.",
      },
      2: {
        topic: "Physical vs. Transition Risk & Scenario Analysis",
        formulaLabel: "Shadow Carbon Price Impact",
        formulaText: "EBITDA Stress = Unhedged Emissions (tCO2e) × Shadow Carbon Price ($/t)",
        detail:
          "Core climate risk models NGFS warming pathways (1.5°C orderly vs. hot-house scenarios) and stranded-asset write-downs.",
      },
      3: {
        topic: "Sustainable Fixed Income, Stewardship & Greenwashing Controls",
        formulaLabel: "Green Bond Use-of-Proceeds Tracking",
        formulaText: "4 ICMA Pillars: Use of Proceeds + Project Evaluation + Management of Proceeds + Reporting",
        detail:
          "Applied stewardship pairs proxy voting and engagement milestones with strict EU SFDR / SEC anti-greenwashing disclosures.",
      },
      4: {
        topic: "Net-Zero Portfolio Alignment & Sovereign Transition Stress",
        formulaLabel: "Implied Temperature Rise (ITR)",
        formulaText: "Portfolio Carbon Budget Overshoot / Undershoot Relative to 1.5°C Sector Pathway",
        detail:
          "Advanced climate risk integrates Scope 3 supply-chain exposure into sovereign and corporate credit spreads.",
      },
    },
    caseStudy: {
      title: "Physical Asset Conservation & Long-Horizon Risk",
      detail:
        "Inspect how long-term environmental attrition shapes physical asset survival across decades.",
      href: "/methodology",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Just as climate models quantify long-term physical degradation, Panel Profits models environmental paper attrition across 9 historical eras.",
      href: "/methodology",
    },
    quizPool: [
      {
        prompt: "Under the GHG Protocol, which scope covers indirect emissions from purchased electricity, steam, heating, and cooling?",
        options: ["Scope 1", "Scope 2", "Scope 3"],
        correctIndex: 1,
        explanation: "Scope 1 covers direct owned emissions, Scope 2 covers purchased energy, and Scope 3 covers upstream/downstream value-chain emissions.",
      },
      {
        prompt: "A carbon border tax that lowers the profitability of high-emission manufacturers is an example of:",
        options: ["Acute physical risk", "Transition risk", "Sovereign liquidity risk"],
        correctIndex: 1,
        explanation: "Policy, legal, technology, and market shifts toward a lower-carbon economy are classified as transition risks.",
      },
    ],
  },

  GLOBAL_FIDUCIARY: {
    key: "GLOBAL_FIDUCIARY",
    discipline: "International Wealth, Advisory & Fiduciary Governance",
    labMode: "WEALTH_AFTER_TAX",
    summary:
      "Cross-border asset allocation, currency hedging, ERISA/Prudent Expert fiduciary governance, and international financial planning standards (EFA/EFP/CEFA/CIIA/AIF).",
    coreConcepts: [
      "Uncovered & covered interest rate parity, FX forward hedging, and global diversification",
      "Fiduciary standard of care (Prudent Expert Rule, IPS governance, fee transparency)",
      "Cross-border tax treaties, withholding credits, and multi-currency rebalancing",
    ],
    levelFocus: {
      1: {
        topic: "Global Markets, FX Parity & Fiduciary Foundations",
        formulaLabel: "Covered Interest Rate Parity",
        formulaText: "F / S = (1 + r_domestic) / (1 + r_foreign)",
        detail:
          "Level 1 establishes international currency mechanics, global equity/bond benchmarks, and core fiduciary duties of loyalty and care.",
      },
      2: {
        topic: "Cross-Border Portfolio Construction & Tax Coordination",
        formulaLabel: "Domestic-Currency Return on Foreign Asset",
        formulaText: "R_domestic = (1 + R_foreign) × (1 + R_FX) - 1",
        detail:
          "Core advisory strategy decomposes foreign asset performance into local-market return and currency translation impact.",
      },
      3: {
        topic: "Institutional Governance, IPS Monitoring & Manager Oversight",
        formulaLabel: "Fiduciary 4-Step Governance Loop",
        formulaText: "Organize (IPS) → Formalize (Asset Allocation) → Implement (Execution) → Monitor (Review)",
        detail:
          "Applied governance enforces documented Investment Policy Statements, conflict-of-interest audits, and periodic benchmark reviews.",
      },
      4: {
        topic: "Multi-Jurisdiction Execution & Complex Advisory Cases",
        formulaLabel: "FX Carry & Hedge Cost",
        formulaText: "Annualized Hedge Cost ≈ r_domestic - r_foreign",
        detail:
          "Advanced execution balances currency-hedged fixed income against unhedged global equity exposures.",
      },
    },
    caseStudy: {
      title: "Global Market Clocks & Cross-Border Liquidity",
      detail:
        "Inspect global exchange sessions and multi-market price discovery on Panel Profits.",
      href: "/market",
    },
    crossAssetCallout: {
      title: "Cross-Asset Application on Panel Profits",
      detail:
        "Cross-border edition tracking (US Direct vs. Canadian Price Variants vs. UK/Australian editions) mirrors international asset-class segmentation.",
      href: "/market",
    },
    quizPool: [
      {
        prompt: "If a European equity rises +10.0% in EUR while the EUR depreciates -4.0% against the USD, what is the exact USD return?",
        options: ["+6.00%", "+5.60%", "+14.40%"],
        correctIndex: 1,
        explanation: "R_USD = (1 + 0.10) × (1 - 0.04) - 1 = 1.10 × 0.96 - 1 = +5.60%.",
      },
      {
        prompt: "What is the foundational document governing an institutional fiduciary committee's objectives, constraints, and rebalancing bands?",
        options: ["Form 10-K", "Investment Policy Statement (IPS)", "Prospectus Supplement"],
        correctIndex: 1,
        explanation: "An Investment Policy Statement (IPS) establishes return objectives, risk tolerance, asset-class bands, and monitoring procedures.",
      },
    ],
  },
};

export function resolveExamDomain(courseName: string): ExamDomainProfile {
  const prefix = (courseName.split("—")[0] || "").trim().toUpperCase();

  if (prefix === "SIE") return DOMAIN_PROFILES.SIE;
  if (prefix === "SERIES 6") return DOMAIN_PROFILES.SERIES_6;
  if (prefix === "SERIES 7") return DOMAIN_PROFILES.SERIES_7;
  if (prefix === "SERIES 9" || prefix === "SERIES 10") return DOMAIN_PROFILES.FINRA_SUPERVISION;
  if (prefix === "SERIES 24" || prefix === "SERIES 27") return DOMAIN_PROFILES.FINRA_PRINCIPAL;
  if (prefix === "SERIES 57") return DOMAIN_PROFILES.SERIES_57;
  if (prefix === "SERIES 63" || prefix === "SERIES 65" || prefix === "SERIES 66")
    return DOMAIN_PROFILES.NASAA_FIDUCIARY;
  if (prefix === "SERIES 79" || prefix === "SERIES 82") return DOMAIN_PROFILES.FINRA_IB_PRIVATE;
  if (prefix === "SERIES 99") return DOMAIN_PROFILES.SERIES_99;

  if (prefix.startsWith("CFA") || prefix.startsWith("CIPM")) return DOMAIN_PROFILES.CFA_ANALYSIS;
  if (prefix === "CFP" || prefix === "CHFC" || prefix === "CLU" || prefix === "RICP")
    return DOMAIN_PROFILES.WEALTH_PLANNING;
  if (prefix.startsWith("FRM") || prefix.startsWith("PRM")) return DOMAIN_PROFILES.QUANT_RISK;
  if (prefix.startsWith("CAIA") || prefix === "CIMA") return DOMAIN_PROFILES.ALTERNATIVES_CAIA;
  if (prefix === "CPA" || prefix === "CA" || prefix === "ACCA")
    return DOMAIN_PROFILES.ACCOUNTING_AUDIT;
  if (prefix.includes("ESG") || prefix.includes("CLIMATE") || prefix.includes("SCR"))
    return DOMAIN_PROFILES.ESG_CLIMATE;

  return DOMAIN_PROFILES.GLOBAL_FIDUCIARY;
}
