export interface ResearchPaperSection {
  heading: string;
  body: string;
  equation?: string;
}

export interface ResearchPaper {
  id: string;
  title: string;
  category: "white-paper" | "scholarly-paper";
  authors: string[];
  publicationDate: string;
  institution: string;
  abstract: string;
  downloadUrl: string | null;
  readOnlineUrl?: string;
  doiOrRef: string;
  sections: ResearchPaperSection[];
}

export const RESEARCH_PAPERS_REGISTRY: ResearchPaper[] = [
  {
    id: "wp-2026-v5-supply",
    title: "Nine-Era Physical Supply Physics, Edition Channel Multipliers & Conditional EV Grading (B_max)",
    category: "white-paper",
    authors: ["Gregory D. Goyins", "Panel Profits Quantitative Research Group"],
    publicationDate: "2026-12-23",
    institution: "Panel Profits / Comic Book Stock Exchange",
    abstract:
      "Empirical specification of the closed-form two-stage attrition identity S_total,e = (1 - R_e) × (1 - D_e) across 341,596 cataloged comic issues, edition channel multipliers (Direct Market, US Newsstand, CPV 4.9%, Mark Jewelers 1.5%, Whitman 2.5%), and Near-Mint+ conditional EV grading simulation with Show & Bin Radar B_max thresholds.",
    downloadUrl: null,
    readOnlineUrl: "/methodology",
    doiOrRef: "PP-V5-SUPPLY-2026",
    sections: [
      {
        heading: "1. Two-Stage Physical Attrition Across Nine Publishing Eras",
        body: "Physical comic supply decays through two sequential filters: wholesale return stripping (R_e) prior to retail sale, and post-sale household attrition (D_e) over subsequent decades. Across our 341,596-issue dataset, total survival S_total,e rises from 3.50% in Platinum (<1938) and 5.76% in Golden (1938–1945) to 11.20% in Silver (1956–1969), 23.40% in Bronze (1970–1983), 67.86% in Copper (1984–1991), and 97.02% in Post-Modern (2017+). For Direct Market exclusives from 1973 onward, non-returnable terms set R_e = 0.",
        equation: "S_total,e = (1 - R_e) × (1 - D_e)   |   Direct Market (1973+): R_e = 0",
      },
      {
        heading: "2. Edition Channel Allocation & Mispricing Opportunity Score (MOS)",
        body: "Parent print runs partition into five distinct physical channels: Direct Market, US Newsstand (declining from 100% pre-1973 to 2% post-2001), Canadian Price Variants (4.9% share), Mark Jewelers military-base inserts (1.5% share), and Whitman multi-packs (2.5% share). Comparing surviving 9.8 pools against observed price ratios isolates structural mispricings where variant scarcity far exceeds market premium.",
        equation: "MOS = (G_direct / G_variant) / (P_9.8,variant / P_9.8,direct)",
      },
      {
        heading: "3. Conditional EV Grading & Show & Bin B_max Ceiling",
        body: "Evaluating a raw copy against the 9.8 price alone overstates expected return when 9.8 grade yield is low. Our Conditional EV engine weights realized prices across Near-Mint+ grades (9.8, 9.6, 9.4, 9.2) using empirical census shares and sets a strict Show & Bin acquisition ceiling B_max with a 50% safety margin above grading fees.",
        equation: "E[V] = Σ w_g × P_g (g ∈ {9.8, 9.6, 9.4, 9.2})   |   B_max = max(0, 0.50 × P_9.8 - $45)",
      },
    ],
  },
  {
    id: "sp-2026-v5-census",
    title: "115-Slot CGC Census Decomposition & Latent Ungraded 9.8 Pool Bounds Across Nine Publishing Eras",
    category: "scholarly-paper",
    authors: ["Gregory D. Goyins", "Panel Profits Quantitative Research Group"],
    publicationDate: "2026-12-23",
    institution: "Panel Profits Quantitative Research Group",
    abstract:
      "Formalizes the 23-grade × 5-label (115-slot) census matrix across 12,783,975 CGC cells, separating Universal Blue slabs from Signature Series, Qualified, Restored, and Conserved labels to derive empirical 9.8 grade yield and lower-bound ungraded latent supply L_9.8 = max(0, P_9.8 - C_9.8) under SHA-256 epistemic provenance.",
    downloadUrl: null,
    readOnlineUrl: "/methodology",
    doiOrRef: "PP-V5-CENSUS-2026",
    sections: [
      {
        heading: "1. The 23 × 5 (115-Slot) Census Tensor",
        body: "Treating total CGC population as a single scalar conflates unrestored Universal Blue copies with Signature Series, Restored, Qualified, and Conserved labels. Our normalized schema preserves 23 numerical grades (10.0 down to 0.5) across 5 label categories (115 slots per issue, totaling 12,783,975 cells) while retaining NULL for unrecorded non-Universal breakdowns instead of fabricating zeros.",
        equation: "C_total = C_Universal + C_Signature + C_Restored + C_Qualified + C_Conserved",
      },
      {
        heading: "2. Empirical 9.8 Grade Yield vs. Era Prior (φ_era)",
        body: "Condition survival depends on paper stock, ink coverage, and distribution handling. When at least 20 Universal copies are graded, empirical 9.8 yield Y_9.8 = C_9.8 / C_Universal replaces the era prior φ_era (ranging from 0.05% in Platinum to 55.00% in Post-Modern), exposing low-yield modern traps with black or square-bound covers.",
        equation: "Y_9.8 = C_9.8 / C_Universal (when C_Universal ≥ 20, else φ_era)",
      },
      {
        heading: "3. Latent Ungraded 9.8 Supply Lower Bound & Pool Saturation",
        body: "Combining edition surviving supply with grade yield establishes a theoretical 9.8 candidate pool P_9.8. Subtracting existing graded 9.8 slabs yields the ungraded latent 9.8 pool L_9.8, while Pool Saturation measures how much of the theoretical 9.8 ceiling has already been encapsulated.",
        equation: "L_9.8 = max(0, P_9.8 - C_9.8)   |   Pool Saturation = C_9.8 / max(P_9.8, 1)",
      },
    ],
  },
  {
    id: "wp-2026-21m",
    title: "The 21 Metric Framework for Sequential Art Valuation & Asset Pricing",
    category: "white-paper",
    authors: ["Devon Knight", "Marcus Vance"],
    publicationDate: "2026-09-12",
    institution: "Panel Profits Quantitative Research Group",
    abstract:
      "A rigorous mathematical formulation of the 21 core quantitative financial metrics governing comic book assets. Covers PPIX index weighting, census float velocity, CGC/CBCS grade-delta spreads, FMV clearing yields, CIMA order book depth, and liquidity-adjusted carrying costs across raw and slabbed instruments.",
    downloadUrl: "/research/white-papers/wp-2026-21m.pdf",
    doiOrRef: "PP-QUANT-2026-021",
    sections: [
      {
        heading: "1. Price-Ladder Monotonicity & Verified Clearing Anchor",
        body: "Across secondary collectible markets, thin order books frequently produce inverted grade pricing where an isolated 9.2 sale exceeds a stale 9.6 quote. The 21-Metric Framework enforces monotonic grade-lattice ordering across verified completed sales—separating Tier 1 realized auction anchors from unverified dealer asking prices.",
        equation: "P_g ≤ P_g' for all canonical grades g < g' (Monotonicity Constraint)",
      },
      {
        heading: "2. Census Float Velocity & Grade-Delta Spreads",
        body: "Liquidity is measured by annual verified transaction turnover relative to graded Universal float (Census Float Velocity), paired with the Grade-Delta Spread quantifying the percentage step-up from 9.4 to 9.6 and 9.6 to 9.8. Steep 9.6→9.8 cliffs signal condition-sensitive keys where grading submission risk dominates.",
        equation: "Float Velocity = N_sales,12m / max(C_Universal, 1)   |   Spread_9.6→9.8 = (P_9.8 - P_9.6) / P_9.6",
      },
      {
        heading: "3. Liquidity-Adjusted Carrying Cost & Index Weighting",
        body: "Storage, insurance, grading turnaround fees, and bid-ask slippage create an explicit carrying cost between raw acquisition and slabbed liquidation. Benchmark indices (CE70, PPIX 100) weight constituents by verified market capitalization capped by realized turnover depth.",
        equation: "Net Carry Yield = (P_9.8 - P_raw - Fee_grade - Slippage) / (P_raw + Fee_grade)",
      },
    ],
  },
  {
    id: "wp-2026-01",
    title: "Market Capitalization Models for Atomic Asset Classes in Comic Book Equities",
    category: "white-paper",
    authors: ["Devon Knight", "Marcus Vance"],
    publicationDate: "2026-08-14",
    institution: "Panel Profits Quantitative Research Group",
    abstract:
      "This white paper introduces a standardized market capitalization methodology for evaluating individual comic book issues as atomic asset units. By aggregating CGC/CBCS census float, realized auction clearing prices, and FMV liquidity spreads, we construct an institutional valuation index for vintage and modern comic holdings.",
    downloadUrl: "/research/white-papers/wp-2026-01.pdf",
    doiOrRef: "PP-WP-2026-001",
    sections: [
      {
        heading: "1. Atomic Asset Unit Definition & Grade-Weighted Float",
        body: "Unlike fungible corporate shares, a single comic issue trades across 23 discrete condition grades. Atomic market capitalization aggregates the census count in each graded tier multiplied by that tier's verified clearing price, establishing an observable encapsulated float value.",
        equation: "Cap_encapsulated = Σ (C_g × P_g) across graded tiers g ∈ [0.5, 10.0]",
      },
      {
        heading: "2. Sovereign Seat Selection & Free-Float Haircuts",
        body: "To prevent illiquid micro-caps or unverified outliers from distorting benchmark indices, constitutional seats (such as the 70-seat CE70) require verified multi-venue transaction history and apply free-float liquidity weights rather than raw surviving print-run estimates.",
        equation: "Index Weight_i = (Cap_i × Liquidity_Factor_i) / Σ (Cap_j × Liquidity_Factor_j)",
      },
      {
        heading: "3. Cross-Era Scarcity Value Score (SVS) Normalization",
        body: "Because Golden Age books trade in single-digit 9.8 populations while Modern keys trade in thousands, SVS normalizes realized 9.8 prices and transaction counts on a logarithmic surviving-pool denominator so cross-era rankings remain comparable.",
        equation: "SVS = (P_9.8 × ln(1 + N_9.8)) / ln(max(Pool_9.8, 1) + 10)",
      },
    ],
  },
  {
    id: "wp-2026-02",
    title: "Variant Ratio Dilution & Secondary Market Floor Resistance",
    category: "white-paper",
    authors: ["Elena Rostova", "Claire Holloway"],
    publicationDate: "2026-06-22",
    institution: "Panel Profits Distribution & Retail Analytics",
    abstract:
      "An empirical investigation into retail incentive variants (1:25, 1:50, 1:100) and their long-term impact on primary issue valuations. The study measures distributor Final Order Cutoff (FOC) spikes against secondary market price erosion.",
    downloadUrl: "/research/white-papers/wp-2026-02.pdf",
    doiOrRef: "PP-WP-2026-002",
    sections: [
      {
        heading: "1. FOC Retailer Tiering & Artificial Print-Run Inflation",
        body: "High-ratio retailer incentives (1:25, 1:50, 1:100) compel comic shops to over-order Cover A copies at Final Order Cutoff (FOC) to unlock scarce variants. This mechanic inflates Cover A surviving supply while flooding the secondary market with discounted base copies within 90 days of release.",
        equation: "Implied Cover A Print Floor = N_variants × Ratio_tier",
      },
      {
        heading: "2. Post-Release Decay Curves: Incentive vs. Distribution Channels",
        body: "Empirical sales tracking distinguishes artificially gated modern variants (where Cover A and Cover B share identical Post-Modern cardstock survival) from historical distribution variants (Newsstand, Canadian Price Variants, Mark Jewelers) whose scarcity stems from permanent physical attrition.",
        equation: "Retention Ratio_90d = P_secondary,t+90 / P_FOC_release",
      },
      {
        heading: "3. Floor Resistance & Collector Liquidity Concentration",
        body: "Once promotional hype fades, secondary floor resistance concentrates in the canonical first-printing Cover A or genuine low-census key appearances rather than mid-tier ratio variants lacking story or character catalyst significance.",
      },
    ],
  },
  {
    id: "sp-2026-01",
    title: "Econometric Analysis of Intellectual Property Adaptations on Blue-Chip Collectibles",
    category: "scholarly-paper",
    authors: ["Dr. Thaddeus Pryor", "Sarah Chen"],
    publicationDate: "2026-04-10",
    institution: "Journal of Cultural Asset Economics & Panel Profits",
    abstract:
      "A scholarly paper analyzing 40 years of comic book market data during major studio film and television announcements. We evaluate the pre-trailer speculative run versus post-release liquidity contraction across 1,200 key issue appearances.",
    downloadUrl: "/research/scholarly-papers/sp-2026-01.pdf",
    doiOrRef: "DOI:10.1016/j.jcae.2026.04.012",
    sections: [
      {
        heading: "1. Event-Study Windows: Announcement, Trailer Drop & Theatrical Release",
        body: "Across 1,200 key issue observations, abnormal returns cluster sharply between studio casting/SDCC announcement and official trailer release (t = -180 to -30 days), followed by classic 'buy the rumor, sell the news' mean reversion once theatrical box-office uncertainty resolves.",
        equation: "CAR(t_1, t_2) = Σ (R_i,t - E[R_i,t | Benchmark_era])",
      },
      {
        heading: "2. Elastic Supply Response in Modern vs. Vintage Eras",
        body: "When prices spike 3× during a media catalyst, Copper and Modern keys with large ungraded latent pools (L_9.8) experience rapid CGC submission surges that expand 9.8 supply and compress spreads within 6–12 months. Silver and Golden Age keys exhibit inelastic supply, sustaining higher post-catalyst floors.",
        equation: "Supply Elasticity ε_9.8 = (%Δ C_9.8,t+6m) / (%Δ P_9.8,catalyst)",
      },
      {
        heading: "3. Post-Release Liquidity Contraction & Volatility Regimes",
        body: "Bid-ask spreads widen significantly after theatrical release as speculative buyers exit, elevating realized volatility and shifting market regimes from momentum expansion to illiquid consolidation.",
      },
    ],
  },
  {
    id: "sp-2026-02",
    title: "Census Float Dynamics & High-Grade Slab Scarcity in Post-War Comics",
    category: "scholarly-paper",
    authors: ["Jax Mercer", "Gideon Vane"],
    publicationDate: "2026-01-18",
    institution: "International Society for Asset Valuation",
    abstract:
      "This paper examines census population trends for Silver and Bronze Age key issues graded at 9.6 and 9.8. We model the relationship between third-party grading submission rates and realized price spreads in major auction houses.",
    downloadUrl: "/research/scholarly-papers/sp-2026-02.pdf",
    doiOrRef: "DOI:10.1016/j.jcae.2026.01.005",
    sections: [
      {
        heading: "1. Decadal Submission Saturation in Silver & Bronze Keys",
        body: "Post-war Silver (1956–1969) and Bronze (1970–1983) issues face severe physical attrition (11.20% and 23.40% total survival) and low high-grade yields (0.35% and 2.50% era priors). As collector awareness matures, new 9.8 discoveries decelerate asymptotically toward zero.",
        equation: "dC_9.8 / dt ∝ (P_9.8 - C_9.8) × Submission_Intensity",
      },
      {
        heading: "2. The 9.6-to-9.8 Convexity Premium",
        body: "Because Silver and Bronze printing defects (miscuts, spine ticks, staple stress, newsprint tanning) disproportionately cap clean copies at 9.4 or 9.6, the price multiple between CGC 9.6 and CGC 9.8 exhibits extreme convexity—frequently reaching 3× to 8× on major keys.",
        equation: "Convexity Multiple = P_9.8 / P_9.6",
      },
      {
        heading: "3. Auction Clearing Dispersion & Provenance Verification",
        body: "At the top of the census pyramid, eye-appeal variance within identical numerical grades (page-quality white vs. off-white, pedigree provenance) drives dispersion across Heritage, ComicConnect, and ComicLink auction realizations.",
      },
    ],
  },
];
