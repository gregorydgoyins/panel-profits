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
  sections?: ResearchPaperSection[];
}

export const RESEARCH_PAPERS_REGISTRY: ResearchPaper[] = [
  {
    id: "wp-2026-v5-supply",
    title: "Nine-Era Physical Supply Physics, Edition Channel Multipliers & Conditional EV Grading (B_max)",
    category: "white-paper",
    authors: ["Gregory D. Goyins", "Panel Profits Quantitative Research Group"],
    publicationDate: "2026-12-23",
    institution: "Panel Profits / Comic Book Stock Exchange",
    abstract: "Empirical specification of the closed-form two-stage attrition identity S_total,e = (1 - R_e) × (1 - D_e) across 341,596 cataloged comic issues, edition channel multipliers (Direct Market, US Newsstand, CPV 4.9%, Mark Jewelers 1.5%, Whitman 2.5%), and Near-Mint+ conditional EV grading simulation with Show & Bin Radar B_max thresholds.",
    downloadUrl: null,
    readOnlineUrl: "/methodology",
    doiOrRef: "PP-V5-SUPPLY-2026"
  },
  {
    id: "sp-2026-v5-census",
    title: "115-Slot CGC Census Decomposition & Latent Ungraded 9.8 Pool Bounds Across Nine Publishing Eras",
    category: "scholarly-paper",
    authors: ["Gregory D. Goyins", "Panel Profits Quantitative Research Group"],
    publicationDate: "2026-12-23",
    institution: "Panel Profits Quantitative Research Group",
    abstract: "Formalizes the 23-grade × 5-label (115-slot) census matrix across 12,783,975 CGC cells, separating Universal Blue slabs from Signature Series, Qualified, Restored, and Conserved labels to derive empirical 9.8 grade yield and lower-bound ungraded latent supply L_9.8 = max(0, P_9.8 - C_9.8) under SHA-256 epistemic provenance.",
    downloadUrl: null,
    readOnlineUrl: "/methodology",
    doiOrRef: "PP-V5-CENSUS-2026"
  },
  // --- 21 METRICS & QUANTITATIVE COMIC FINANCIAL PAPERS (ZERO MYTHOLOGY) ---
  {
    id: "wp-2026-21m",
    title: "The 21 Metric Framework for Sequential Art Valuation & Asset Pricing",
    category: "white-paper",
    authors: ["Devon Knight", "Marcus Vance"],
    publicationDate: "2026-09-12",
    institution: "Panel Profits Quantitative Research Group",
    abstract: "A rigorous mathematical formulation of the 21 core quantitative financial metrics governing comic book assets. Covers PPIX index weighting, census float velocity, CGC/CBCS grade-delta spreads, FMV clearing yields, CIMA order book depth, and liquidity-adjusted carrying costs across raw and slabbed instruments.",
    downloadUrl: "/research/white-papers/wp-2026-21m.pdf",
    doiOrRef: "PP-QUANT-2026-021"
  },
  {
    id: "wp-2026-01",
    title: "Market Capitalization Models for Atomic Asset Classes in Comic Book Equities",
    category: "white-paper",
    authors: ["Devon Knight", "Marcus Vance"],
    publicationDate: "2026-08-14",
    institution: "Panel Profits Quantitative Research Group",
    abstract: "This white paper introduces a standardized market capitalization methodology for evaluating individual comic book issues as atomic asset units. By aggregating CGC/CBCS census float, realized auction clearing prices, and FMV liquidity spreads, we construct an institutional valuation index for vintage and modern comic holdings.",
    downloadUrl: "/research/white-papers/wp-2026-01.pdf",
    doiOrRef: "PP-WP-2026-001"
  },
  {
    id: "wp-2026-02",
    title: "Variant Ratio Dilution & Secondary Market Floor Resistance",
    category: "white-paper",
    authors: ["Elena Rostova", "Claire Holloway"],
    publicationDate: "2026-06-22",
    institution: "Panel Profits Distribution & Retail Analytics",
    abstract: "An empirical investigation into retail incentive variants (1:25, 1:50, 1:100) and their long-term impact on primary issue valuations. The study measures distributor Final Order Cutoff (FOC) spikes against secondary market price erosion.",
    downloadUrl: "/research/white-papers/wp-2026-02.pdf",
    doiOrRef: "PP-WP-2026-002"
  },
  {
    id: "sp-2026-01",
    title: "Econometric Analysis of Intellectual Property Adaptations on Blue-Chip Collectibles",
    category: "scholarly-paper",
    authors: ["Dr. Thaddeus Pryor", "Sarah Chen"],
    publicationDate: "2026-04-10",
    institution: "Journal of Cultural Asset Economics & Panel Profits",
    abstract: "A scholarly paper analyzing 40 years of comic book market data during major studio film and television announcements. We evaluate the pre-trailer speculative run versus post-release liquidity contraction across 1,200 key issue appearances.",
    downloadUrl: "/research/scholarly-papers/sp-2026-01.pdf",
    doiOrRef: "DOI:10.1016/j.jcae.2026.04.012"
  },
  {
    id: "sp-2026-02",
    title: "Census Float Dynamics & High-Grade Slab Scarcity in Post-War Comics",
    category: "scholarly-paper",
    authors: ["Jax Mercer", "Gideon Vane"],
    publicationDate: "2026-01-18",
    institution: "International Society for Asset Valuation",
    abstract: "This paper examines census population trends for Silver and Bronze Age key issues graded at 9.6 and 9.8. We model the relationship between third-party grading submission rates and realized price spreads in major auction houses.",
    downloadUrl: "/research/scholarly-papers/sp-2026-02.pdf",
    doiOrRef: "DOI:10.1016/j.jcae.2026.01.005"
  }
];
