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
      "Empirical specification of the closed-form two-stage attrition model across 341,596 cataloged comic issues, edition channel multipliers (Direct Market, US Newsstand, Canadian Price Variants, Mark Jewelers, and Whitman), and Near-Mint+ conditional expected value grading simulation with Show & Bin Radar walk-away ceilings.",
    downloadUrl: null,
    readOnlineUrl: "/methodology",
    doiOrRef: "PP-V5-SUPPLY-2026",
    sections: [
      {
        heading: "1. Executive Overview",
        body: "Most collectible valuation models treat original print runs as if every printed comic book survived intact into modern dealer inventory. In reality, physical comic supply is governed by two severe sequential filters: wholesale return stripping on newsstands and decades of household wear. Across 341,596 cataloged comic issues and 12,783,975 CGC census cells, this white paper establishes a unified framework for estimating surviving physical float, partitioning parent print runs across five distinct distribution channels, and pricing raw grading risk without relying on optimistic 9.8 assumptions.",
      },
      {
        heading: "2. Historical & Institutional Context",
        body: "As documented in Panel Profits Book I and Book II, from 1938 through 1972 North American comic books shipped almost exclusively through returnable newsstand wholesalers on acidic groundwood newsprint prone to rapid oxidation. Unsold issues had their top covers torn off for distributor credit and their pages pulped. In 1973, Phil Seuling's Direct Market agreement allowed specialty comic shops to purchase issues non-returnable—eliminating wholesale pulping overnight for Direct editions while leaving newsstand racks returnable. Meanwhile, WWII paper drives, the 1954 Senate Subcommittee hearings, and the 1990s polybag boom created nine distinct survival regimes.",
      },
      {
        heading: "3. Plain-English Methodology Walkthrough",
        body: "Every issue begins with a parent print run classified as Reported (cited postal or publisher statement), Derived (interpolated between adjacent statements), or Modeled (era baseline). We apply an era-specific wholesale return rate (set to zero for post-1972 Direct Market issues) followed by a post-sale household attrition rate. That surviving physical float is then partitioned across Direct Market, US Newsstand, Canadian Price Variants (4.9% share), Mark Jewelers inserts (1.5%), and Whitman multi-packs (2.5%).",
        equation: "Two-Stage Survival = (1 - Wholesale Return Share) × (1 - Household Attrition Share)",
      },
      {
        heading: "4. Empirical Findings from the 3.27M-Record Warehouse",
        body: "Across our 3,277,024-record canonical clearinghouse and 341,596 modeled supply issues, total physical survival rises from 3.50% in Platinum (<1938) and 5.76% in Golden (1938–1945) to 11.20% in Silver (1956–1969), 23.40% in Bronze (1970–1983), 67.86% in Copper (1984–1991), and 97.02% in Post-Modern (2017+). Crucially, Direct Market copies of Bronze and Copper keys survive at roughly 1.3× to 1.9× the rate of their Newsstand counterparts, while empirical 9.8 yields diverge sharply from era averages on black-cover and square-bound keys.",
      },
      {
        heading: "5. Worked Real-Issue Case Studies",
        body: "In Amazing Spider-Man #252 (1984, Copper Age), the Direct Market edition preserves roughly 87% of its allocated print run, whereas the US Newsstand (~68% survival) and 4.9%-share Canadian Price Variant (~68% survival on a tiny initial pool) leave far tighter 9.8 floats. Similarly, in our Conditional EV Simulator ($150 raw cost + $45 grading fee), Invincible #1 (2003, Direct) produces +$3,415.91 expected net profit because its high-grade realizations clear fees easily, whereas unpriced Golden Age issues with zero 9.8 comps are rejected cleanly.",
      },
      {
        heading: "6. Microstructure & Clearinghouse Implications (Books III–IV)",
        body: "Collectors should never subtract $45 from a 9.8 price and treat the remainder as guaranteed profit. Book II demonstrates how 20% auction buyer premiums, seller commissions, and wide thin-market bid-ask spreads turn naive flips into net losses—while Books III and IV show how our 25-firm autonomous agent architecture, clearinghouse risk engine, and grade-stratified FMV lattices enforce disciplined capital allocation. By weighting expected slab value across 9.8, 9.6, 9.4, and 9.2 outcomes and enforcing a Show & Bin walk-away ceiling of half the verified 9.8 price minus $45, raw buyers protect themselves from spine-tick downgrades and round-trip transaction friction.",
        equation: "Walk-Away Raw Ceiling = max(0, 50% of Verified 9.8 Price - $45 Grading Fee)",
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
      "Formalizes the 23-grade by 5-label (115-slot) census matrix across 12,783,975 CGC cells, separating Universal Blue slabs from Signature Series, Qualified, Restored, and Conserved labels to derive empirical 9.8 grade yield and lower-bound ungraded latent supply under SHA-256 epistemic provenance.",
    downloadUrl: null,
    readOnlineUrl: "/methodology",
    doiOrRef: "PP-V5-CENSUS-2026",
    sections: [
      {
        heading: "1. Executive Overview",
        body: "Treating total CGC graded population as a single headline number obscures critical differences in restoration, signature status, and grade concentration. This study decomposes third-party census data into 115 discrete slots per issue—23 numerical grades from 10.0 down to 0.5 across 5 label classes—enabling precise measurement of unrestored Universal 9.8 scarcity and remaining ungraded latent pools.",
      },
      {
        heading: "2. Historical & Institutional Context",
        body: "Since CGC's founding in 2000, millions of comic books have been encapsulated. However, public summary headers frequently aggregate Universal Blue labels alongside yellow Signature Series slabs, purple Restored books, green Qualified books (often missing Marvel Value Stamps or coupons), and Conserved copies. Conflating these categories distorts true unrestored supply.",
      },
      {
        heading: "3. Plain-English Methodology Walkthrough",
        body: "For each issue, we ingest grade-by-grade counts for Universal copies and preserve separate slots for Signature, Restored, Qualified, and Conserved copies. Whenever a public source provides only a label total without a grade-level breakdown, unrecorded cells remain explicitly NULL rather than being fabricated as zeros. When 20 or more Universal copies are graded, the issue's real empirical 9.8 pass rate replaces the generic era prior.",
        equation: "Total Graded = Universal + Signature + Restored + Qualified + Conserved",
      },
      {
        heading: "4. Empirical Findings from the 3.27M-Record Warehouse",
        body: "Across 13.77 million census rows in the v5 database, empirical 9.8 grade yields range from near-zero in Golden and Silver Age books to over 55% in Post-Modern cardstock variants—with notable low-yield anomalies on dark-ink Copper and Modern issues where yields fall below 15% despite high raw survival.",
      },
      {
        heading: "5. Worked Real-Issue Case Studies",
        body: "Comparing a 1960s Silver Age key against a 1991 Copper Age key illustrates pool saturation: on Silver Age keys, existing 9.8 slabs often approach or exhaust the theoretical 9.8 survivor ceiling, leaving negligible latent ungraded 9.8 supply. On 1990s keys, thousands of theoretical 9.8 candidates remain ungraded, meaning price spikes rapidly induce new slab submissions.",
      },
      {
        heading: "6. Microstructure & Clearinghouse Implications (Books III–IV)",
        body: "Market makers, autonomous desk agents (Book III), and clearinghouse risk engines (Book IV) evaluate pool saturation alongside headline census counts. Low saturation in a high-survival era signals latent dilution risk if prices rally, whereas high saturation in a low-survival era confirms structural scarcity.",
        equation: "Latent Ungraded 9.8 Pool = max(0, Theoretical 9.8 Pool - Existing CGC 9.8 Slabs)",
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
      "A rigorous formulation of the 21 core quantitative financial metrics governing comic book assets. Covers PPIX index weighting, census float velocity, CGC/CBCS grade-delta spreads, FMV clearing yields, order-book depth, and liquidity-adjusted carrying costs across raw and slabbed instruments.",
    downloadUrl: "/research/white-papers/wp-2026-21m.pdf",
    doiOrRef: "PP-QUANT-2026-021",
    sections: [
      {
        heading: "1. Executive Overview",
        body: "Collectible comic books lack the continuous order books and standardized quarterly disclosures of public corporate equities. The 21-Metric Framework establishes a disciplined set of liquidity, valuation, and grade-dispersion indicators so analysts can compare issues consistently across eras without confusing wishful asking prices for market clearing levels.",
      },
      {
        heading: "2. Historical & Institutional Context",
        body: "For decades, comic book price guides relied on annual dealer surveys that lagged real auction realizations by months and routinely interpolated unrecorded grades using fixed ratios. As online auction houses and third-party grading matured, verified transaction ledgers made empirical microstructure analysis possible for the first time.",
      },
      {
        heading: "3. Plain-English Methodology Walkthrough",
        body: "The framework enforces three core rules: first, realized completed sales always outrank unexecuted asking prices; second, grade ladders must remain monotonically ordered so thin-book outliers never invert 9.4 above 9.6; and third, liquidity is measured by 12-month transaction turnover relative to graded Universal float.",
        equation: "Float Velocity = Annual Verified Sales / max(Universal Graded Population, 1)",
      },
      {
        heading: "4. Empirical Findings from the 3.27M-Record Warehouse",
        body: "Analyzing 7.79 million price observations reveals dramatic dispersion in turnover across eras: flagship Copper and Modern keys turn over multiple times per month, while Golden Age keys may clear only once or twice a year, creating steep liquidity haircuts and wide bid-ask spreads.",
      },
      {
        heading: "5. Worked Real-Issue Case Studies",
        body: "Tracking the step-up from CGC 9.4 to 9.6 and 9.6 to 9.8 across Silver and Bronze keys demonstrates why grade-delta spreads matter: when a 9.8 trades at 4× the 9.6 price, raw submission variance dominates expected returns far more than broad index beta.",
      },
      {
        heading: "6. Microstructure & Clearinghouse Implications (Books III–IV)",
        body: "Active participants and autonomous market makers (Books III–IV) size positions according to verified annual turnover rather than headline market capitalization, factoring 20% buyer premiums, grading fees, shipping, insurance, and turnaround latency into net expected carry.",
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
      "This white paper introduces a standardized market capitalization methodology for evaluating individual comic book issues as atomic asset units. By aggregating CGC/CBCS census float, realized auction clearing prices, and liquidity spreads, we construct an institutional valuation index for vintage and modern comic holdings.",
    downloadUrl: "/research/white-papers/wp-2026-01.pdf",
    doiOrRef: "PP-WP-2026-001",
    sections: [
      {
        heading: "1. Executive Overview",
        body: "Unlike fungible shares of a public corporation, every comic book issue trades across 23 discrete condition grades and multiple distribution editions. This paper defines an atomic market capitalization model that aggregates encapsulated value grade-by-grade while adjusting for free-float liquidity.",
      },
      {
        heading: "2. Historical & Institutional Context",
        body: "Early attempts to index collectible markets multiplied an issue's highest recorded 9.8 price by its entire census count—massively overstating true market value because lower-grade copies trade at steep discounts and ungraded raw copies carry restoration and condition risk.",
      },
      {
        heading: "3. Plain-English Methodology Walkthrough",
        body: "Encapsulated market cap sums the observed census count at each grade multiplied by that exact grade's verified clearing price. Constitutional benchmark seats (such as CE70) further apply liquidity weights so illiquid single-sale anomalies cannot dominate index movements.",
        equation: "Encapsulated Cap = Sum across grades (Census Count at Grade × Verified Clearing Price at Grade)",
      },
      {
        heading: "4. Empirical Findings from the 3.27M-Record Warehouse",
        body: "Across the 70 constitutional CE70 seats and 118 equity-universe issues, value concentrates heavily in the top three grades (9.8, 9.6, 9.4) for post-1970 books, whereas Golden and Silver Age capitalization is spread across mid-grades from 3.0 through 8.5.",
      },
      {
        heading: "5. Worked Real-Issue Case Studies",
        body: "Comparing Action Comics #1 (1938) against Invincible #1 (2003) shows why Cross-Era Scarcity Value Scoring (SVS) normalizes surviving 9.8 pools logarithmically: both assets represent genuine cultural anchors despite three orders of magnitude difference in surviving copy counts.",
      },
      {
        heading: "6. Microstructure & Clearinghouse Implications (Books III–IV)",
        body: "Benchmark builders, 25-firm autonomous desks (Book III), and clearinghouse portfolio engines (Book IV) weight holdings by verified grade-level liquidity rather than headline 9.8 multiples, preserving strict separation between slabbed and ungraded assets.",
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
        heading: "1. Executive Overview",
        body: "Modern comic publishers rely heavily on tiered retailer incentive variants (1:25, 1:50, 1:100) to boost pre-release Final Order Cutoff (FOC) orders. This study examines how artificial variant gating inflates Cover A supply and tests whether high-ratio modern variants hold secondary-market floors after release hype fades.",
      },
      {
        heading: "2. Historical & Institutional Context",
        body: "Whereas 1980s Canadian Price Variants and Mark Jewelers inserts emerged organically from regional and military retail channels, modern retailer incentives are manufactured inside comic-shop distribution where nearly 100% of copies are immediately bagged, boarded, and preserved in Near-Mint condition.",
      },
      {
        heading: "3. Plain-English Methodology Walkthrough",
        body: "We contrast 90-day and 12-month price retention on modern ratio variants against historical distribution variants, normalizing by implied Cover A print-run floors generated to unlock retailer tiers.",
        equation: "Implied Cover A Print Floor = Unlocked Variants × Variant Ratio Tier",
      },
      {
        heading: "4. Empirical Findings from the 3.27M-Record Warehouse",
        body: "Incentive variants on non-key story issues exhibit steep post-release price decay within 90 days as speculator supply hits auction marketplaces, whereas canonical first-printing Cover A issues and true distribution variants retain stronger collector liquidity.",
      },
      {
        heading: "5. Worked Real-Issue Case Studies",
        body: "Evaluating Post-Modern flagship issues alongside 1984 Copper Newsstands illustrates the divide: a 1984 CPV's scarcity cannot be replicated by a future printing, whereas a 1:50 cover without a major first appearance faces relentless competition from subsequent store exclusives.",
      },
      {
        heading: "6. Microstructure & Clearinghouse Implications (Books III–IV)",
        body: "Long-horizon collectors and clearinghouse risk monitors (Books III–IV) distinguish organic physical attrition (Newsstands, CPVs, Mark Jewelers) from artificial FOC ratio scarcity before paying steep release-week premiums.",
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
        heading: "1. Executive Overview",
        body: "Live-action film and streaming announcements are the single most visible price catalyst in collectible comics. Analyzing 1,200 key issue appearances across four decades, this paper measures abnormal returns from studio casting leaks through theatrical release and documents how ungraded latent supply dampens post-release gains in modern eras.",
      },
      {
        heading: "2. Historical & Institutional Context",
        body: "From Tim Burton's 1989 Batman to the modern Marvel Cinematic Universe and streaming adaptations, media catalysts pull mainstream attention—and speculative capital—into specific first appearances overnight.",
      },
      {
        heading: "3. Plain-English Methodology Walkthrough",
        body: "We measure cumulative abnormal returns across three event windows: rumor/announcement, official trailer release, and opening weekend, segmented by era supply elasticity (how fast collectors can submit raw copies for grading when prices surge).",
        equation: "Supply Elasticity = (% Change in Graded 9.8 Supply at +6 Months) / (% Price Spike at Catalyst)",
      },
      {
        heading: "4. Empirical Findings from the 3.27M-Record Warehouse",
        body: "Abnormal returns concentrate heavily between casting announcement and trailer drop, followed by classic 'buy the rumor, sell the news' mean reversion after theatrical release. Modern keys with large ungraded pools experience rapid CGC submission surges within 6 months, compressing 9.8 premiums.",
      },
      {
        heading: "5. Worked Real-Issue Case Studies",
        body: "Contrasting Silver Age character debuts against Modern streaming-era debuts shows why Golden and Silver Age keys hold higher post-catalyst floors: their surviving physical supply is inelastic, whereas modern keys absorb price spikes through fresh grading volume.",
      },
      {
        heading: "6. Microstructure & Clearinghouse Implications (Books III–IV)",
        body: "Option traders and clearinghouse volatility desks (Books III–IV) track implied volatility expansion ahead of major convention panels and respect latent ungraded pool size before chasing post-trailer momentum.",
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
        heading: "1. Executive Overview",
        body: "Post-war Silver (1956–1969) and Bronze (1970–1983) comic books occupy a unique middle ground in collectible economics: they survive in sufficient numbers to support active auction markets, yet flawless 9.8 examples remain extraordinarily scarce due to era printing tolerances and newsstand wear.",
      },
      {
        heading: "2. Historical & Institutional Context",
        body: "High-speed 1960s and 1970s web presses produced off-center staples, miscut wraps, and soft newsprint edges before the books ever reached drugstore racks. Decades later, only a tiny fraction of surviving copies pass strict 9.8 inspection.",
      },
      {
        heading: "3. Plain-English Methodology Walkthrough",
        body: "We track decadal submission growth curves alongside the 9.6-to-9.8 convexity multiple—measuring how sharply realized auction prices accelerate at the very top of the Universal grade ladder.",
        equation: "9.6-to-9.8 Convexity Multiple = Verified 9.8 Price / Verified 9.6 Price",
      },
      {
        heading: "4. Empirical Findings from the 3.27M-Record Warehouse",
        body: "With total survival at 11.20% in Silver and 23.40% on Bronze newsstands (45.00% on post-1972 Direct copies), 9.8 discovery rates taper asymptotically on flagship keys while 9.6-to-9.8 multiples frequently reach 3× to 8×.",
      },
      {
        heading: "5. Worked Real-Issue Case Studies",
        body: "Evaluating Bronze Age keys such as Moon Knight #1 (1980) alongside 1960s Silver Age Marvel keys demonstrates how the 1973 Direct Market break expanded 9.4–9.6 liquidity while leaving 9.8s fiercely contested.",
      },
      {
        heading: "6. Microstructure & Clearinghouse Implications (Books III–IV)",
        body: "Collectors and portfolio risk desks (Books III–IV) seeking vintage exposure with manageable downside often find superior risk-adjusted value in clean 9.4 and 9.6 slabs, avoiding extreme 9.8 convexity unless eye appeal and page quality are exceptional.",
      },
    ],
  },
];
