# Book Four: Panel Profits — Quantitative Supply Physics & Exchange Simulation Manual

**Author:** Gregory D. Goyins  
**Platform:** Comic Book Stock Exchange (`https://comicbookstockexchange.com`)  
**Edition:** Volume IV · 341,596 Cataloged Issues · 115-Slot CGC Census Tensor · 9-Era Physical Survival Model

---

## Table of Contents

1. **Executive Foreword: From the Room Test to Physical Supply Physics**
2. **Chapter 1:** The Grading Arbitrage & Expected Value Playbook
3. **Chapter 2:** Variant & Newsstand Micro-Economics
4. **Chapter 3:** Reading the Tape — Comic Equity Indices, Volatility & Market Regimes
5. **Chapter 4:** Comic Derivatives — Pricing Time, Catalyst Risk & Forward Carry with Options and Futures
6. **Appendix A:** Quantitative Methodology & Simulation Rules
7. **Appendix B:** Autonomous Exchange, Derivatives & Market Telemetry Rules
8. **Back Matter:** Reader Redemption & 30-Day Pro Trial (`PANELPROFITS30`)

---

## Executive Foreword: From the Room Test to Physical Supply Physics

In *Book One*, we established **The Room Test** so that the claim *"investment-grade"* means the exact same thing in a bull market as in a bear market, and the exact same thing for a lifelong collector as for an institutional skeptic. In *Book Two*, we constructed the institutional plumbing of a persistent financial civilization—segregated ledgers, thin-float order books, and circuit breakers. In *Book Three*, we unified the Four-Dimensional Valuation Surface with the formal rules of the training exchange.

*Book Four* brings that entire architecture down to the physical paper itself.

A ten-cent comic book printed on acidic groundwood newsprint was never meant to survive seventy years. Between the printing press and the collector's mylar sleeve stand two ruthless filters: wholesale distributor pulping ($R_e$) and decades of household attrition ($D_e$). Across **341,596 cataloged issues** spanning nine historical eras—from Platinum (`< 1938`, `3.50%` survival) and Golden (`1938–1945`, `5.76%` survival) to Copper (`1984–1991`, `67.86%` survival) and Post-Modern (`2017–present`, `97.02%` survival)—this fourth volume documents the exact physical supply equations, 115-slot CGC Census probabilities, and derivatives pricing kernels running live at **ComicBookStockExchange.com**.

Every parameter table, worked case study, and cryptographic SHA-256 digest that follows adheres to one non-negotiable covenant: **zero synthetic noise**. Where a historical price or print run is unverified, it remains honestly `NULL`—because an audited market requires the truth even when the ledger is silent.

---

# Chapter 1: The Grading Arbitrage & Expected Value Playbook

*A raw comic book in a back-issue bin is neither a lottery ticket nor an heirloom until its surviving census and conditional grade odds are placed on the table. Where Book One established The Room Test so that 'investment-grade' means the same thing in a bull market as in a bear market, Chapter 1 applies that same discipline to the raw-to-slab submission desk.*

## Why "Average Price" Is a Trap for Raw Buyers

Most comic book collectors make grading decisions using simple subtraction: they look up the recent sale price of a CGC 9.8, subtract the raw asking price and a $45 grading fee, and treat the remainder as guaranteed profit. In a market where condition distribution is steeply skewed, naive subtraction is the fastest way to lose money.

Consider two modern comics that both sell for **$50 raw** and **$800 in CGC 9.8**. On the surface, both appear to offer a **+$705** net grading spread. Yet in the Panel Profits v5 dataset, their real-world outcomes could not be more different:

- **Book A** is a cardstock variant with an **85% empirical 9.8 grade yield** ($Y_{9.8} = 0.85$). Nearly nine out of ten clean copies submitted to CGC come back 9.8.
- **Book B** is a black-cover newsprint or square-bound issue with a **9.5% empirical 9.8 grade yield** ($Y_{9.8} = 0.095$)—like *Invincible* #87 (2012, 9.5% yield) or *Spider-Verse* #6 (2020, 8.3% yield).

If you buy Book B at $50 raw assuming a 9.8 outcome, nine times out of ten your slab will return in 9.6, 9.4, or 9.2, where market prices drop off a cliff. To price raw submissions like an institutional desk rather than a gambler, Panel Profits replaces naive price subtraction with a conditional Expected Value (EV) simulation.

---

## The Panel Profits Expected Value (EV) Simulation Engine

Rather than guessing grade odds, the Panel Profits simulation model (`simulate_cgc_grading_ev`) extracts each issue's exact **Near-Mint+ (9.2 through 9.8)** Universal label distribution from the 115-Slot CGC Census Matrix.

### 1. Conditional Near-Mint Grade Probabilities
When a collector inspects a clean, unread raw candidate at a show or online, the relevant question is not *"What percentage of all copies since publication hit 9.8?"*—it is *"Given that this copy is already in Near-Mint condition (9.2 or better), what is its conditional probability of landing in 9.8, 9.6, 9.4, or 9.2?"*

Let $C_g$ denote the Universal CGC population at grade $g \in \{9.8, 9.6, 9.4, 9.2\}$, and define the Near-Mint+ census pool as:

$$N_{\text{NM+}} = C_{9.8} + C_{9.6} + C_{9.4} + C_{9.2}$$

When $N_{\text{NM+}} > 0$, the empirical conditional grade probabilities are:

$$p_g = \frac{C_g}{N_{\text{NM+}}} \quad \text{for } g \in \{9.8, 9.6, 9.4, 9.2\}$$

*(For newly released or ungraded issues where $N_{\text{NM+}} = 0$, the simulator falls back to calibrated era yield priors $\phi_e$—ranging from `0.0010` in the Golden Age to `0.1400` in the Copper Age and `0.5500` in the Post-Modern era.)*

### 2. Grade Step-Down Valuation Curve
Because high-grade comic pricing exhibits sharp non-linear convexity—where the jump from 9.6 to 9.8 routinely doubles or triples value—the simulator applies empirical step-down valuation multipliers anchored to the issue's verified CGC 9.8 trailing average ($\bar{P}_{9.8}$):

- $V_{9.8} = 1.00 \times \bar{P}_{9.8}$ (Verified CGC 9.8 average)
- $V_{9.6} = 0.48 \times \bar{P}_{9.8}$ (Near Mint+ step-down)
- $V_{9.4} = 0.30 \times \bar{P}_{9.8}$ (Near Mint baseline)
- $V_{9.2} = 0.20 \times \bar{P}_{9.8}$ (Near Mint- floor)

### 3. Probability-Weighted Net Profit & Capital ROI
Given a raw acquisition price $P_{\text{raw}}$ and all-in grading/shipping cost $F_{\text{grade}}$ (default `$45.00`), the expected gross slab value is:

$$E[V_{\text{slab}}] = p_{9.8}V_{9.8} + p_{9.6}V_{9.6} + p_{9.4}V_{9.4} + p_{9.2}V_{9.2}$$

Subtracting total capital at risk ($K = P_{\text{raw}} + F_{\text{grade}}$) yields Expected Net Profit and Expected Capital ROI:

$$E[\Pi] = E[V_{\text{slab}}] - (P_{\text{raw}} + F_{\text{grade}}), \qquad \text{EV ROI}_{\%} = \frac{E[\Pi]}{P_{\text{raw}} + F_{\text{grade}}} \times 100$$

**Decision Rule:** Execute the raw purchase and submission only when $E[\Pi] > 0$ and two-way market liquidity satisfies $N_{9.8\text{ sales}} \ge 5$ and $N_{\text{raw sales}} \ge 5$.

---

## Worked Empirical Case Studies from the v5 Ledger

| Issue & Edition | Raw Cost ($P_{\text{raw}}$) | Grading Fee | Verified $\bar{P}_{9.8}$ | Expected Slab Value $E[V_{\text{slab}}]$ | Expected Net Profit $E[\Pi]$ | Decision Signal |
|---|---:|---:|---:|---:|---:|---|
| *Invincible* #1 (2003, Direct) | `$150.00` | `$45.00` | `$6,544.26` | `$3,610.91` | `+$3,415.91` | Strong Positive EV |
| *ASM* #252 (1984, Canadian PV) | `$150.00` | `$45.00` | `$3,279.68` | `$1,414.11` | `+$1,219.11` | Strong Positive EV |
| *Batman* #1 (2011, Newsstand) | `$130.43` | `$45.00` | `$2,971.17` | `$2,098.40` | `+$1,922.97` | High-Yield Arbitrage |
| *Action Comics* #1 (1938, Golden) | `$150.00` | `$45.00` | `—` | `$0.00` | `-$195.00` | Zero 9.8 Pool (Reject) |

---

## The "Show & Convention Bin Radar" Rule ($B_{\max}$)

When flipping through back-issue boxes at a comic convention or local comic shop (LCS), collectors rarely have time to run a full multi-grade probability model on every book. To give buyers an instant, conservative ceiling at the bin, Panel Profits derives the **Max Safe Raw Buy Price ($B_{\max}$)**:

$$B_{\max} = \max\left(0, \; 0.50 \cdot \bar{P}_{9.8} - F_{\text{grade}}\right)$$

By capping raw acquisition cost at half the 9.8 value minus grading fees, a collector builds an automatic 50% margin of safety against a one-grade miss (9.6 instead of 9.8) while preserving triple-digit percentage upside whenever the book hits 9.8.

---

# Chapter 2: Variant & Newsstand Micro-Economics

*Every comic book enters the world through a physical distribution gate—a drugstore spinner rack, a non-returnable specialty shop, a Canadian border truck, or an overseas military exchange. Treating those four channels as a single undifferentiated print run is the surest way to misprice scarcity.*

## The Parent-Print-Run Fallacy

One of the most pervasive analytical errors in comic book valuation is assigning a sub-edition the entire print run of its parent issue. When historical circulation tables report that *Amazing Spider-Man* #252 (May 1984) had a gross print run of **470,527 copies**, naive price guides treat Direct Editions, US Newsstand copies, Canadian Price Variants, and Mark Jewelers inserts as slices of the same undifferentiated ocean.

In reality, comic book distribution between 1972 and 2001 operated across distinct physical supply channels—each with its own initial print allocation, returnability rules, and post-sale survival friction. Treating a Canadian Price Variant or Mark Jewelers insert as part of a 470,527-copy run overstates its true supply by **$20\times$ to $66\times$**.

---

## Channel Allocation Multipliers Across Eras

To model true edition-level scarcity, Panel Profits decomposes every parent print run $G_{\text{parent}}$ into channel-specific allocated print runs using historical distribution share multipliers ($\alpha_{c, e}$):

$$G_{\text{edition}} = \text{round}\left(G_{\text{parent}} \times \alpha_{c, e}\right)$$

### 1. Direct Market vs. US Newsstand Transition (1973–Present)

| Historical Era | Years | US Newsstand Share ($\alpha_{\text{newsstand}}$) | Direct Market Share ($\alpha_{\text{direct}}$) | Structural Distribution Regime |
|---|---|---:|---:|---|
| **Pre-Direct Market** | `< 1973` | `100.0%` (`1.00`) | `0.0%` (`0.00`) | Pure newsstand & drugstore spinner racks |
| **Bronze Age** | `1973–1983` | `65.0%` (`0.65`) | `35.0%` (`0.35`) | Early comic shops emerge alongside mass newsstands |
| **Early Copper Age** | `1984–1986` | `42.0%` (`0.42`) | `58.0%` (`0.58`) | Direct Market overtakes newsstand volume |
| **Late Copper Age** | `1987–1991` | `20.0%` (`0.20`) | `80.0%` (`0.80`) | Speculator boom concentrates orders in Direct shops |
| **Modern Era** | `1992–2001` | `8.0%` (`0.08`) | `92.0%` (`0.92`) | Newsstands shrink to grocery & bookstore racks |
| **Independent / Post-Modern** | `2002–Present` | `2.0%` (`0.02`) | `98.0%` (`0.98`) | Boutique newsstand remnants (e.g., *Batman* #1 2011) |

### 2. Specialty Retail & Geographic Sub-Editions
- **Canadian Price Variants (`CANADIAN_PRICE_VARIANT`, 1982–1986):** $\alpha = 0.049$ (`4.9%`). Printed with higher Canadian cover prices strictly for Canadian newsstand distribution.
- **Whitman Multi-Pack Variants (`WHITMAN`, 1977–1984):** $\alpha = 0.025$ (`2.5%`). Produced for three-pack polybagged retail distribution through department stores and toy chains.
- **Mark Jewelers Inserts (`MARK_JEWELERS`, 1972–1991):** $\alpha = 0.015$ (`1.5%`). Bound with a multi-page jewelry catalog insert and distributed exclusively to U.S. military base exchanges (PX/BX) worldwide.

---

## Dual-Stage Attrition: Why Newsstand & Variant Supply Compresses Further

While Direct Market copies were sold non-returnable to collectors who immediately bagged and boarded them ($R_{\text{direct}} = 0$), Newsstand, Canadian Price Variant, and Mark Jewelers copies were subject to wholesale unsold return pulping ($R_e$) and rough rack handling before reaching a collector's hands:

$$N_{\text{edition}} = \text{round}\left(G_{\text{edition}} \times (1 - R_e)\right)$$

$$P_{9.8,\text{edition}} = \text{round}\left(G_{\text{parent}} \times \alpha_{c, e} \times (1 - R_e) \times \phi_e\right)$$

### Case Study: *Amazing Spider-Man* #252 (May 1984) Across Four Channels
Applying the Panel Profits edition-slice multipliers to *Amazing Spider-Man* #252 ($G_{\text{parent}} = 470,527$, Copper Age $R_e = 0.22$, $\phi_e = 0.14$):

| Edition Scope | Channel Share ($\alpha$) | Allocated Gross ($G_{\text{ed}}$) | Net Distributed ($N_{\text{ed}}$) | Theoretical 9.8 Pool ($P_{9.8}$) | Verified Avg 9.8 Price | Price Premium vs. Direct |
|---|---:|---:|---:|---:|---:|---|
| **Direct Edition** | `58.0%` | `272,906` | `272,906` | `38,207` | `$1,495.20` | Baseline (`1.00×`) |
| **US Newsstand** | `42.0%` | `197,621` | `154,145` | `21,580` | `$1,770.77` | `+18.4%` (`1.18×`) |
| **Canadian Price Variant** | `4.9%` | `23,056` | `17,984` | `2,518` | `$3,279.68` | `+119.3%` (`2.19×`) |
| **Mark Jewelers Insert** | `1.5%` | `7,058` | `5,505` | `771` | `—` (`$390.49` raw) | Ultra-Micro Pool |

---

## The Edition Mispricing Opportunity Score ($\text{MOS}$)

When a variant edition has $15\times$ fewer copies than the Direct Edition ($G_{\text{direct}} / G_{\text{variant}} = 15.0$) but trades at only $1.2\times$ the Direct Edition price ($\bar{P}_{9.8,\text{variant}} / \bar{P}_{9.8,\text{direct}} = 1.20$), the market has failed to price in physical scarcity. Panel Profits formalizes this inefficiency as the **Mispricing Opportunity Score**:

$$\text{MOS} = \frac{G_{\text{direct}} / G_{\text{variant}}}{\bar{P}_{9.8,\text{variant}} / \bar{P}_{9.8,\text{direct}}}$$

- $\text{MOS} \approx 1.0$: Price premium matches supply scarcity (efficiently priced).
- $\text{MOS} \gg 1.0$: Supply scarcity far exceeds the current market price premium—signaling an undervalued variant or newsstand arbitrage target.

---

# Chapter 3: Reading the Tape — Comic Equity Indices, Volatility & Market Regimes

*A sealed vault of graded comic books, audited and cross-referenced against a public ledger, is a secular temple—yet even a temple needs a barometer. Chapter 3 replaces auction-night folklore with constitutional indices and volatility gauges.*

## Why Single-Book Anecdotes Lie About the Market

In traditional comic collecting, market sentiment is driven by headlines. A single record-shattering auction sale for *Action Comics* #1 or *Amazing Fantasy* #15 makes collectors believe the entire market is roaring—even when 90% of Bronze, Copper, and Modern keys are quietly drifting sideways. Conversely, a post-movie dip in a single over-printed modern spec book triggers panic across forums while Golden and Silver Age blue chips hold firm.

To replace rumor with institutional telemetry, Panel Profits measures the comic book market the same way Wall Street measures equities: through a multi-tiered hierarchy of benchmark indices, volatility gauges, and systemic regime indicators.

---

## The Four Core Market Barometers

Rather than relying on a single unweighted average, Panel Profits tracks four distinct benchmark barometers—each designed to isolate a specific layer of market liquidity and era risk:

### 1. The CE70 Sovereign Index (Blue-Chip Barometer)
- **What It Tracks:** The 70 sovereign blue-chip seats of the comic book market—the foundational keys of the Platinum, Golden, Atomic, and Silver Ages (*Action Comics* #1, *Detective Comics* #27, *Marvel Comics* #1, *Amazing Fantasy* #15, *Fantastic Four* #1, *X-Men* #1).
- **How to Read It:** Because these 70 issues have ultra-low surviving pools (typically 5%–11% physical survival) and near-zero ungraded latent 9.8 supply, the CE70 acts as the market's "Dow Jones Industrial Average." When CE70 climbs (`2,486.45 pts`, `+0.68%`), institutional capital and high-net-worth collectors are actively bidding up irreplaceable historical assets.

### 2. The PPIX 100 Multi-Era Benchmark
- **What It Tracks:** A diversified basket of 100 liquid issues spanning all nine comic book eras—from Golden Age war/superhero keys through Bronze Age horror, Copper Age newsstands, and Independent/Post-Modern breakouts (*The Walking Dead* #1, *Invincible* #1, *Ultimate Fallout* #4).
- **How to Read It:** Modeled on the S&P 100, PPIX 100 (`1,130.82 pts`, `+0.56%`) measures broad collector participation across price tiers. If CE70 is flat while PPIX 100 surges, retail liquidity is rotating out of six-figure grails into affordable $200–$3,000 Bronze, Copper, and Modern keys.

### 3. The GoCollect CPI Index (External Grading Pulse)
- **What It Tracks:** Weekly third-party certified composite movements synchronized every Monday and updated every Wednesday (`GC-CPI`).
- **How to Read It:** Serves as an external cross-check on certified slab turnover, highlighting divergences between verified auction clearing prices and broader retail slab listings.

### 4. The PPIX Composite Index (`PPIX-COMP`)
- **What It Tracks:** The master systemic barometer (`1,808.63 pts`, `+0.64%`) weighting all market tiers across the baseline-priced universe.
- **How to Read It:** Your single-glance answer to *"Is the overall comic market expanding or contracting today?"*

---

## Volatility Indices (`$VPP`, `$VGLD`, `$VSLV`, `$VMRV`)

In equity markets, the VIX measures expected 30-day turbulence. In Panel Profits, four dedicated volatility indices measure price dispersion and auction variance across specific market segments:

- **`$VPP` (Panel Vol Index):** Broad market implied volatility across all comic equities (e.g., `22.00` = calm, orderly price discovery).
- **`$VGLD` (Golden Age Vol Index) & `$VSLV` (Silver Age Vol Index):** Track price swings in high-ticket vintage grails, where thin auction frequency can create wide gaps between consecutive sales.
- **`$VMRV` (Marvel Vol Index):** Captures publisher-specific event volatility—spiking around major theatrical trailers, casting announcements, and convention rumors before reverting once real sales data settles.

> **Collector Playbook Rule:** High volatility (`$VPP > 35`) widens bid-ask spreads and punishes impatient buyers chasing trailer hype; low volatility (`$VPP <= 25`, `REGIME: CALM`) signals stable, predictable clearing prices ideal for executing raw-to-9.8 grading arbitrage.

---

## Reading the Market Telemetry Strip

Across the top of the Panel Profits exchange, four real-time systemic indicators summarize market health in seconds:
- **`REGIME` (`CALM` vs. `ELEVATED` / `STRESSED`):** Classifies the macro environment by combining index momentum with realized volatility.
- **`DRAWDOWN` (e.g., `3.8%`):** Measures how far the composite market currently sits below its trailing peak—helping collectors distinguish healthy 3%–5% pullbacks from genuine 20%+ bear corrections.
- **`STRESS` (e.g., `0.124`):** A normalized $[0, 1]$ systemic liquidity gauge measuring bid-ask friction and failed auction reserves.
- **`TECTONIC` (`1`):** Flags structural regime shifts—such as a sudden wave of new CGC 9.8 census submissions diluting a previously scarce Copper or Modern key.

---

# Chapter 4: Comic Derivatives — Pricing Time, Catalyst Risk & Forward Carry with Options and Futures

*Spot prices record what a collector paid yesterday; forward curves and option surfaces price the time, vault carry, and catalyst risk between today and tomorrow.*

## Why Spot Prices Alone Are Incomplete

A spot price tells you what a comic book is worth today. It cannot tell you what a comic is worth six months from now after a major movie release, nor can it let a collector hedge a $50,000 key against a sudden census flood without physically selling the slab.

To solve this, Panel Profits introduces synthetic **Comic Futures** and **30-Day Comic Options**—translating physical supply, survival rates, and catalyst volatility into transparent forward curves and risk-defined payoffs.

---

## Comic Futures: Forward Pricing & Cost of Carry (`3M`, `6M`, `12M`)

On the Panel Profits exchange, flagship blue-chip keys trade across 3-Month (`3M`), 6-Month (`6M`), and 12-Month (`12M`) futures contracts—such as `$AC38` (*Action Comics* #1 1938), `$BA40` (*Batman* #1 1940), and `$DE39` (*Detective Comics* #27 1939).

### How Forward NAV Is Priced
In physical commodities and equities, a futures price equals the spot price plus the cost of carry (the financing cost of tying up capital, insurance, and climate-controlled vault storage over time, minus any convenience yield). Because a rare comic book pays no dividend, its forward Net Asset Value ($\text{NAV}_T$) reflects net carry over horizon $T$ (in years):

$$\text{NAV}_T = S_0 \times e^{(r + u - y) \cdot T}$$

where:
- $S_0$ is the current certified spot baseline (e.g., `$5,259,540` for *Action Comics* #1),
- $r + u - y$ is the net annualized carry rate (`~0.70%` annualized institutional vault/financing carry after convenience yield), and
- $T \in \{0.25, 0.50, 1.00\}$ corresponds to the `3M`, `6M`, and `12M` contract expirations.

Look at how that curve appears on the live Panel Profits Futures board for *Action Comics* #1 (1938) (`$AC38`):
- **3M Future (`$AC38 3M`):** NAV **`$5,268,752.74`**
- **6M Future (`$AC38 6M`):** NAV **`$5,277,981.13`**
- **12M Future (`$AC38 12M`):** NAV **`$5,296,486.43`**

That upward-sloping term structure (contango) gives collectors and traders an objective benchmark for time value: if a physical seller demands a 15% premium today for a book whose 12-month forward carry is less than 1%, the seller is overcharging for future appreciation that hasn't happened yet.

---

## 30-Day Comic Options: Trading Catalysts & Hedging Downside

While Futures lock in a linear forward price, **30-Day Comic Options** (`30d Call` and `30d Put`) allow market participants to price asymmetric outcomes around catalysts—such as box-office openings, trailer drops, or major Heritage/ComicConnect signature auctions.

### 1. 30-Day Call Options (`$ACTC-OPT1`, `$FANC-OPT1`, `$AMAC-OPT1`)
- **What It Represents:** The right (without obligation) to capture upside above the strike price $K$ over the next 30 days.
- **When Traders Use Calls:** Ahead of high-volatility media catalysts (e.g., *Fantastic Four* #1 `$FANC-OPT1` or *Amazing Spider-Man* #1 `$AMAC-OPT1`), where implied volatility (`$VMRV` / `$VSLV`) expands the option's time value even before spot sales clear.

### 2. 30-Day Put Options (`$ACTP-OPT1`, `$FANP-OPT1`, `$AMAP-OPT1`)
- **What It Represents:** Downside protection against a drop below strike $K$ over the next 30 days.
- **When Collectors Use Puts:** When holding a high-value slab into an uncertain auction cycle or when `TECTONIC` telemetry warns of rising CGC census saturation (`pool_saturation_pct` climbing rapidly).

### How Option Premiums Respond to Scarcity & Volatility
Every option premium on the Panel Profits chain (`lib/assets/option-chain.ts`) is governed by four live inputs from the underlying comic's supply and telemetry profile:
1. **Spot-to-Strike Moneyness ($S_0 - K$):** Intrinsic value when the contract is in-the-money.
2. **Era Implied Volatility ($\sigma_{\text{eff}}$):** Derived from `$VGLD`, `$VSLV`, or `$VPP` and skewed across moneyness $m = K / S_0$—higher volatility increases time value on both Calls and Puts.
3. **Supply Liquidity & Scarcity Adjustment:** Issues with micro surviving pools (`MICRO_SUPPLY`, `THIN` / `STRESSED` states) carry wider liquidity risk multipliers ($\phi(L) \in \{1.00, 1.15, 1.35\}$).
4. **Time to Expiration ($T = 30 / 365$):** Decays smoothly ($\Theta$) as the 30-day window approaches expiration without a catalyst breakout.

---

## Putting It All Together: The Full-Stack Collector Edge

Across the four chapters and technical appendices of this book, we have built a complete quantitative operating system for comic books:
1. **Physical Supply & Attrition:** Knowing how many copies actually survived (`3.50%` Platinum to `97.02%` Post-Modern) and how channels split between Direct, Newsstand, CPV, and Mark Jewelers.
2. **Grading Arbitrage & Expected Value:** Using the 115-slot CGC census tensor to calculate exact Near-Mint+ grade odds (`simulate_cgc_grading_ev`) and safe raw bin buy ceilings ($B_{\max}$).
3. **Indices, Volatility & Derivatives:** Reading macro market regimes (`CE70`, `PPIX 100`, `$VPP`) and pricing forward carry and catalyst risk with Futures and Options.

---

# Appendix A: Quantitative Methodology & Simulation Rules

*Every claim in this four-volume work rests on an auditable numerical backbone. Appendix A documents the exact two-stage survival identities, channel multipliers, and 115-slot CGC Census equations governing all 341,596 cataloged issues.*

This appendix documents the complete mathematical, empirical, and cryptographic architecture underlying **Panel Profits (ComicBookStockExchange.com)** v5—covering nine-era physical survival physics, edition-level channel allocation, the 115-slot CGC Census tensor, Expected Value (EV) grading simulations, scarcity-adjusted valuation indices, options/telemetry parameters, and epistemic auditability.

---

## Section I: The Nine-Era Physical Supply & Two-Stage Attrition Model

To estimate surviving physical supply from gross print runs without conflating wholesale newsstand returns with post-sale household attrition, Panel Profits models survival across two independent, sequential stages:

$$S_{\text{total}, e} = (1 - R_e) \times (1 - D_e)$$

where:
- $G_{\text{parent}}$ is the **gross parent print run** (total physical copies printed across all North American editions).
- $R_e \in [0, 1]$ is the **wholesale newsstand return rate** (unsold copies stripped or pulped by distributors before reaching collectors).
- $D_e \in [0, 1]$ is the **post-sale physical attrition rate** (copies lost to paper drives, discarding, moisture/UV degradation, or non-archival storage).
- $S_{\text{total}, e} \in [0, 1]$ is the **net two-stage physical survival rate**.
- $\phi_e \in (0, 1)$ is the **era 9.8 Near Mint/Mint yield prior**, representing the fraction of net distributed copies capable of achieving CGC 9.8 preservation under archival storage.

### Nine-Era Parameter Table & Empirical Catalog Totals

| Era | Publication Window | Wholesale Return ($R_e$) | Post-Sale Attrition ($D_e$) | Total Survival ($S_{\text{total}, e}$) | 9.8 Yield Prior ($\phi_e$) | Cataloged Issues ($N_{\text{issues}}$) |
|---|---|---:|---:|---:|---:|---:|
| **Platinum** | `< 1938` | `0.65` | `0.90` | `3.50%` | `0.0005` | `300` |
| **Golden** | `1938–1945` | `0.28` | `0.92` | `5.76%` | `0.0010` | `5,979` |
| **Atomic** | `1946–1955` | `0.35` | `0.88` | `7.80%` | `0.0015` | `16,597` |
| **Silver** | `1956–1969` | `0.44` | `0.80` | `11.20%` | `0.0035` | `19,252` |
| **Bronze** | `1970–1983` | `0.48` | `0.55` | `23.40%` | `0.0250` | `28,150` |
| **Copper** | `1984–1991` | `0.22` | `0.13` | `67.86%` | `0.1400` | `24,381` |
| **Modern** | `1992–2001` | `0.08` | `0.08` | `84.64%` | `0.3800` | `35,699` |
| **Independent** | `2002–2016` | `0.03` | `0.04` | `93.12%` | `0.4800` | `73,918` |
| **Post-Modern** | `2017–present` | `0.01` | `0.02` | `97.02%` | `0.5500` | `137,320` |
| **Total Catalog** | **All Eras** | — | — | — | — | **`341,596`** |

### Direct Market Non-Returnability Override (1973–Present)
Beginning with the emergence of the non-returnable Direct Market in `1973`, comic specialty shop orders (`edition_scope = 'DIRECT'`) carried no wholesale return privilege. For all `DIRECT` editions with `publication_year >= 1973`:

$$R_{\text{effective}} = 0.0, \qquad S_{\text{effective}} = 1 - D_e$$

Thus, a Copper Age (`1984–1991`) Direct Edition carries $S_{\text{effective}} = 1 - 0.13 = 87.00\%$, whereas its returnable US Newsstand counterpart carries $S_{\text{effective}} = (1 - 0.22)(1 - 0.13) = 67.86\%$.

---

## Section II: Edition-Level Channel Allocation & Scarcity Multipliers

Assigning a sub-edition the entire print run of its parent issue overstates true physical supply by $20\times$ to $66\times$. Panel Profits decomposes every parent print run $G_{\text{parent}}$ into channel-specific allocated print runs using empirical distribution multipliers ($\alpha_{c, e}$):

$$G_{\text{edition}} = \text{round}\left(G_{\text{parent}} \times \alpha_{c, e}\right)$$

### 1. Direct Market vs. US Newsstand Transition
| Historical Regime | Years | US Newsstand Share ($\alpha_{\text{newsstand}}$) | Direct Market Share ($\alpha_{\text{direct}}$) | Structural Distribution Regime |
|---|---|---:|---:|---|
| **Pre-Direct Market** | `< 1973` | `100.0%` (`1.00`) | `0.0%` (`0.00`) | Pure newsstand & drugstore spinner racks |
| **Bronze Age** | `1973–1983` | `65.0%` (`0.65`) | `35.0%` (`0.35`) | Early comic specialty shops emerge |
| **Early Copper Age** | `1984–1986` | `42.0%` (`0.42`) | `58.0%` (`0.58`) | Direct Market overtakes newsstand volume |
| **Late Copper Age** | `1987–1991` | `20.0%` (`0.20`) | `80.0%` (`0.80`) | Speculator boom concentrates Direct orders |
| **Modern Era** | `1992–2001` | `8.0%` (`0.08`) | `92.0%` (`0.92`) | Newsstands shrink to grocery & bookstore racks |
| **Independent / Post-Modern** | `2002–Present` | `2.0%` (`0.02`) | `98.0%` (`0.98`) | Boutique newsstand remnants |

### 2. Specialty Retail & Geographic Sub-Editions
- **Canadian Price Variants (`CANADIAN_PRICE_VARIANT`):** $\alpha = 0.049$ (`4.9%`), printed with Canadian cover pricing strictly for Canadian newsstand distribution.
- **Whitman Multi-Pack Variants (`WHITMAN`):** $\alpha = 0.025$ (`2.5%`), produced for pre-bagged three-pack department store distribution.
- **Mark Jewelers Inserts (`MARK_JEWELERS`):** $\alpha = 0.015$ (`1.5%`), bound with jewelry catalog inserts and distributed exclusively to U.S. military base exchanges (PX/BX).

Applying dual-stage attrition to the allocated edition gross:

$$N_{\text{edition}} = \text{round}\left(G_{\text{edition}} \times (1 - R_{\text{effective}})\right), \qquad P_{9.8,\text{edition}} = \text{round}\left(N_{\text{edition}} \times \phi_e \times \alpha_{\text{physical}}\right)$$

### Worked Case Study: *Amazing Spider-Man* #252 (May 1984)
With $G_{\text{parent}} = 470,527$, Copper Age $R_e = 0.22$, $D_e = 0.13$, and $\phi_e = 0.14$ (from live `panel_profits_scarcity_roi_mv5`):

| Edition Scope | Channel Share ($\alpha$) | Allocated Gross ($G_{\text{ed}}$) | Net Distributed ($N_{\text{ed}}$) | Theoretical 9.8 Pool ($P_{9.8}$) | Verified Avg 9.8 Price ($\bar{P}_{9.8}$) | Verified Avg Raw Price ($\bar{P}_{\text{raw}}$) |
|---|---:|---:|---:|---:|---:|---:|
| **Direct Edition** (`2314987`) | `58.0%` | `272,906` | `272,906` | `38,207` | `$1,495.20` | `$207.75` |
| **US Newsstand** (`3374018`) | `42.0%` | `197,621` | `154,145` | `21,580` | `$1,770.77` | `$220.61` |
| **Canadian Price Variant** (`4991236`) | `4.9%` | `23,056` | `17,984` | `2,518` | `$3,279.68` | `$144.04` |
| **Mark Jewelers Insert** (`7719419`) | `1.5%` | `7,058` | `5,505` | `771` | `—` (unpriced) | `$390.49` |

---

## Section III: The 115-Slot CGC Census Matrix & Latent Supply Bounds

Third-party grading population reports are stored in a normalized **$23 \times 5 = 115$-slot census tensor**:
- **23 Grade Tiers ($g$):** `10.0`, `9.9`, `9.8`, `9.6`, `9.4`, `9.2`, `9.0`, `8.5`, `8.0`, `7.5`, `7.0`, `6.5`, `6.0`, `5.5`, `5.0`, `4.5`, `4.0`, `3.5`, `3.0`, `2.5`, `2.0`, `1.5`, and `1.0/0.5`.
- **5 Label Categories ($\ell$):** `Universal`, `Signature Series`, `Qualified`, `Restored`, and `Conserved`.

Unrecorded non-Universal grade-level breakdowns are stored explicitly as `NULL` rather than fabricated zeros. Let $C_{9.8}$ denote the effective CGC 9.8 population and $C_{\text{total}}$ denote the total graded population across all labels:

1. **Empirical 9.8 Grade Yield ($Y_{9.8}$):**
   $$Y_{9.8} = \frac{C_{9.8}}{C_{\text{total}}} \times 100 \quad (\text{for } C_{\text{total}} > 0)$$
2. **Theoretical 9.8 Pool ($P_{9.8}$):**
   $$P_{9.8} = \text{round}\left(N_{\text{edition}} \times \phi_e \times \alpha_{\text{physical}}\right), \qquad \alpha_{\text{physical}} = 1.00$$
3. **Pool Saturation Ratio ($\rho_{\text{sat}}$):**
   $$\rho_{\text{sat}} = \frac{C_{9.8}}{P_{9.8}} \times 100 \quad (\text{for } P_{9.8} > 0)$$
   - $\rho_{\text{sat}} < 5\%$: `SCARCITY LOCKED`
   - $5\% \le \rho_{\text{sat}} < 20\%$: `MODERATE ABSORPTION`
   - $\rho_{\text{sat}} \ge 20\%$: `CENSUS DILUTION RISK`
4. **Lower-Bound Ungraded Latent 9.8 Supply ($L_{9.8}$):**
   $$L_{9.8} = \max\left(0, \; P_{9.8} - C_{9.8}\right)$$
5. **Central Surviving Ungraded Physical Supply ($U_{\text{central}}$):**
   $$U_{\text{central}} = \max\left(0, \; \text{round}(G_{\text{edition}} \times S_{\text{effective}}) - C_{\text{total}}\right)$$

---

## Section IV: Simulation Rules — Grading Arbitrage, Expected Value (EV) & Bin Radar

### 1. Net Grading Spread & Capital ROI
For baseline screening (`screen_grading_arbitrage`), Panel Profits computes the headline 9.8 grading spread and capital return given grading/shipping fee $F_{\text{grade}} = \$45.00$:

$$\text{Spread}_{9.8} = \bar{P}_{9.8} - \bar{P}_{\text{raw}} - F_{\text{grade}}$$

$$\text{ROI}_{\%} = \frac{\text{Spread}_{9.8}}{\bar{P}_{\text{raw}} + F_{\text{grade}}} \times 100$$

### 2. Probability-Weighted CGC Submission EV Simulation (`simulate_cgc_grading_ev`)
Because naive subtraction ignores condition-skew risk (e.g., black-cover or square-bound issues with $Y_{9.8} < 10\%$), the live EV simulator extracts each issue's conditional **Near-Mint+ ($9.2$–$9.8$)** Universal census distribution:

$$N_{\text{NM+}} = C_{9.8} + C_{9.6} + C_{9.4} + C_{9.2}$$

When $N_{\text{NM+}} > 0$, the conditional grade probabilities are:

$$p_g = \frac{C_g}{N_{\text{NM+}}} \quad \text{for } g \in \{9.8, 9.6, 9.4, 9.2\}$$

When $N_{\text{NM+}} = 0$, the simulator falls back to calibrated era yield priors $\phi_e$. Grade valuations apply empirical convexity step-down multipliers anchored to $\bar{P}_{9.8}$:

$$V_{9.8} = 1.00\,\bar{P}_{9.8}, \qquad V_{9.6} = 0.48\,\bar{P}_{9.8}, \qquad V_{9.4} = 0.30\,\bar{P}_{9.8}, \qquad V_{9.2} = 0.20\,\bar{P}_{9.8}$$

Given raw acquisition cost $P_{\text{raw}}$ and grading fee $F_{\text{grade}}$, total capital at risk is $K = P_{\text{raw}} + F_{\text{grade}}$, and:

$$E[V_{\text{slab}}] = p_{9.8}V_{9.8} + p_{9.6}V_{9.6} + p_{9.4}V_{9.4} + p_{9.2}V_{9.2}$$

$$E[\Pi] = E[V_{\text{slab}}] - (P_{\text{raw}} + F_{\text{grade}}), \qquad \text{EV ROI}_{\%} = \frac{E[\Pi]}{P_{\text{raw}} + F_{\text{grade}}} \times 100$$

**Decision Rule:** Execute submission only when $E[\Pi] > 0$ and two-way market liquidity satisfies $N_{9.8\text{ sales}} \ge 5$ and $N_{\text{raw sales}} \ge 5$ (excluding sketch covers from raw bin arbitrage).

#### Worked EV Case Studies (Verified Live Database Output, $P_{\text{raw}} = \$150$, $F_{\text{grade}} = \$45$)
| Issue & Edition | Verified $\bar{P}_{9.8}$ | Expected Slab Value $E[V_{\text{slab}}]$ | Expected Net Profit $E[\Pi]$ | Signal |
|---|---:|---:|---:|---|
| *Invincible* #1 (2003, Direct, `2410063`) | `$6,544.26` | `$3,610.91` | `+$3,415.91` | Positive EV |
| *Amazing Spider-Man* #252 (1984, CPV, `4991236`) | `$3,279.68` | `$1,414.11` | `+$1,219.11` | Positive EV |
| *Action Comics* #1 (1938, Golden, `2313472`) | `—` | `$0.00` | `-$195.00` | No 9.8 Comp (Reject) |

### 3. Show & Convention Bin Radar Rule ($B_{\max}$)
For rapid back-issue bin evaluation (`app/bin-radar`), the **Max Safe Raw Buy Price** enforces a 50% margin of safety against a one-grade miss:

$$B_{\max} = \max\left(0, \; 0.50 \cdot \bar{P}_{9.8} - F_{\text{grade}}\right)$$

---

## Section V: Scarcity-Adjusted Valuation, Edition Mispricing & Exchange Telemetry

### 1. Cross-Era Scarcity Value Score (`screen_cross_era_index`)
To rank blue-chip issues across eras by combining price magnitude, liquidity depth ($N_{9.8}$ verified sales), and physical 9.8 pool tightness ($P_{9.8}$):

$$\text{SVS} = \frac{\bar{P}_{9.8} \cdot \ln(1 + N_{9.8})}{\ln(\max(P_{9.8}, 1) + 10)}$$

### 2. Edition Mispricing Opportunity Score (`screen_edition_mispricings`)
Contrasts the physical supply ratio between Direct and scarce variant/newsstand editions against their market price ratio:

$$\text{MOS} = \frac{G_{\text{direct}} / G_{\text{variant}}}{\bar{P}_{9.8,\text{variant}} / \bar{P}_{9.8,\text{direct}}}$$

Values $\text{MOS} \gg 1.0$ indicate that variant supply scarcity exceeds the current market price premium.

### 3. Portfolio Weighted Scarcity Score (`app/portfolio-audit`)
For each matched holding $i$ with estimated surviving physical copies $C_{\text{central}, i}$ and position market value $V_i$:

$$S_i = \min\left(100, \; \max\left(1, \; \text{round}\left(100 - 16 \cdot \log_{10}(C_{\text{central}, i})\right)\right)\right)$$

$$\text{Weighted Scarcity Score} = \frac{\sum_i S_i \cdot V_i}{\sum_i V_i}$$

### 4. Exchange Derivatives, Credit & Telemetry Rules (`lib/assets/`)
*(See [Exchange, Derivatives & Market Telemetry Simulation Rules](EXCHANGE_AND_DERIVATIVES_SIM_RULES.md) for the complete mathematical specification of options, futures, bonds, indices, and order-book telemetry.)*

Panel Profits' exchange simulation layer (`option-chain.ts`, `canon-params.ts`) prices standardized equity derivatives and institutional debt using:
- **Option Expiries & Annualization:** Monthly 3rd-Friday OCC-style expirations (`<ROOT>-<YYMMDD><C|P><STRIKE>`), contract multiplier $Q = 100$, round lot `100`, and $A = 252$ trading turns per year.
- **Black-Scholes Pricing with Effective Volatility ($\sigma_{\text{eff}}$):** Combines underlying equity volatility with live entity-graph news catalyst shocks across `OPEN`, `THIN`, `STRESSED`, and `LOCKED` liquidity regimes.
- **Treasury & Credit Curve:** Step-function risk-free curve $y_{\text{rf}}(T) \in [3.5\%, 4.4\%]$ for $T \in [1\text{y}, 10\text{y}+]$, layered with era-calibrated institutional credit spreads (`0.25%` Golden to `1.25%` Independent) and recovery rates (`75%` Golden to `55%` Independent).

---

## Section VI: Epistemic Provenance, Zero-Synthetic-Data Covenant & Cryptographic Auditability

### 1. Epistemic Provenance Hierarchy
Every print-run figure and derived metric carries an explicit epistemic classification:
- **`REPORTED`:** Primary publisher disclosures, USPS Form 3526 Statements of Ownership, or named distributor order reports.
- **`DERIVED`:** Quantitative interpolations anchored to known print-run figures for adjacent issues within the same series.
- **`MODELED`:** Era-calibrated prior estimates applied when no issue-specific or adjacent-series print-run disclosure exists.
- **`UNAVAILABLE`:** Stored as `NULL`; missing print runs or missing market prices are never fabricated.

### 2. Zero-Synthetic-Data Covenant & Unpriced Handling
- Missing market prices remain `NULL` (`—` in UI) and are never zero-filled or extrapolated into fake comps.
- Non-9.8 holdings never receive a 9.8 valuation.
- Unrecorded non-Universal CGC grade breakdowns in `panel_profits_cgc_115_slots_v5` remain `NULL`.

### 3. Cryptographic Auditability & Access Lockdown
- Every row across all **341,596 cataloged issues** in `panel_profits_supply_model_v5` is sealed with a canonical 64-character **`full_row_sha256`** digest verified against transactional import manifests (`panel_profits_import_manifests_v5`).
- All proprietary tables and materialized views enforce Row-Level Security (`ENABLE ROW LEVEL SECURITY`) with `REVOKE ALL` from `anon`, routing client reads exclusively through authenticated `service_role` server APIs (`/api/supply/*`) protected by sliding-window IP rate limiting and strict HTTP security headers.

---

# Appendix B: Autonomous Exchange, Derivatives & Market Telemetry Rules

*Appendix B records the live pricing kernels, Black–Scholes option chains, forward carry curves, and market-regime telemetry rules implemented inside the Comic Book Stock Exchange.*

This specification documents the quantitative simulation rules, pricing kernels, derivatives engines, market indices, and autonomous telemetry state machines implemented across `panel-profits/lib/assets/` (`canon-params.ts`, `canon-formulas.ts`, `option-chain.ts`) and `panel-profits/lib/pricing/` (`sovereign-equity-pricing-engine.ts`, `source-ladder.ts`, `canonical-underwriting-core.ts`).

---

## 1. Comic Equity Pricing & Baseline Valuation Rules

### 1.1 Source Ladder & Baseline Resolution (`lib/pricing/source-ladder.ts`, `sovereign-equity-pricing-engine.ts`)
Underlying comic equity spot prices ($S_0$) follow a strict, non-blended provenance ladder:
- **Tier 1 (Panel Profits Certified 9.8):** Verified trailing secondary-market clearing prices from `verified_sales_ledger`, `ppcf_price_observations`, and `monthly_timeline_observations` anchored to the 14-grade matrix (`RAW`, `2.0` → `10.0`).
- **Tier 2 (ComicBase Reference Baseline):** Annual reference valuations used strictly when live Tier 1 certified comps are absent; missing values remain `NULL` (unpriced).
- **Scarcity Tiers & Liquidity State Mapping (`canon-params.ts`):**
  - `common` (`OPEN`, $\sigma_{\text{floor}} = 0.08$, $y = 0.000$)
  - `uncommon` (`OPEN`, $\sigma_{\text{floor}} = 0.10$, $y = 0.005$)
  - `rare` (`THIN`, $\sigma_{\text{floor}} = 0.14$, $y = 0.012$)
  - `epic` (`THIN`, $\sigma_{\text{floor}} = 0.17$, $y = 0.018$)
  - `legendary` (`STRESSED`, $\sigma_{\text{floor}} = 0.20$, $y = 0.025$)
  - `mythic` (`STRESSED`, $\sigma_{\text{floor}} = 0.28$, $y = 0.040$)
- **Equity Bid/Ask Spread (`canon-formulas.ts` -> `equitySpread`):**
  $$s_{\text{equity}} = \min\left(0.50, \; \max\left(0.005, \; 0.005 + s_{\text{trades}} + s_{\text{days}} + s_{\text{vol}} + s_{\text{asym}}\right)\right)$$
  where $s_{\text{vol}} = \min(0.40, 0.8 \cdot \sigma_{\text{AVE}})$ and $s_{\text{asym}} = \min(0.10, 0.1 \cdot \text{asymmetry})$.

---

## 2. Derivatives Pricing Engine (Options, Futures & Fixed Income)

### 2.1 30/60/90-Day Option Chains (`lib/assets/option-chain.ts`, `canon-formulas.ts`)
- **OCC Symbology & Expiries:** Standardized `<ROOT>-<YYMMDD><C|P><STRIKE>` expiring on the **3rd Friday** of each month at `21:00 UTC` (`4:00 PM EST`), with $Q = 100$ contract multiplier and $A = 252$ trading turns/year.
- **Strike Grid:** Moneyness $m = K / S_0 \in \{0.80, 0.90, 0.95, 1.00, 1.05, 1.10, 1.20\}$.
- **Volatility Skew & Term Surface (`GAME_DESIGN`):**
  $$\sigma(m, T) = \sigma_{\text{eff}} \cdot \left[1 - 0.35 \ln(m) + 1.20 (\ln m)^2 + 0.06 \ln(T / T_0)\right]$$
  where $\sigma_{\text{eff}} = \sigma_{\text{real}} \cdot \phi(L)$ with $\phi(L) \in \{\text{OPEN}: 1.00, \text{THIN}: 1.15, \text{STRESSED}: 1.35\}$.
- **Black–Scholes Kernel (`blackScholes`):**
  $$d_1 = \frac{\ln(S_0/K) + (r + \frac{1}{2}\sigma^2)T}{\sigma\sqrt{T}}, \qquad d_2 = d_1 - \sigma\sqrt{T}$$
  $$C = S_0 \Phi(d_1) - K e^{-rT}\Phi(d_2), \qquad P = K e^{-rT}\Phi(-d_2) - S_0 \Phi(-d_1)$$
  Exposes full Greeks ($\Delta, \Gamma, \nu, \Theta, \rho$). Options are gated (`OPTION.gates`) when `state == 'LOCKED'`, `wavConfidence < 0.7`, `censusConfidence < 0.6`, or `aveVolatility > 0.45`.

### 2.2 Futures Curve & Cost of Carry (`canon-formulas.ts` -> `futuresPrice`)
Forward prices across `3M` ($T = 0.25$), `6M` ($T = 0.50$), and `12M` ($T = 1.00$) expiries follow continuous cost-of-carry:

$$F_0(T) = S_0 \cdot e^{(r + u - y) \cdot T}$$

where $r = y_{\text{rf}}(T)$ is the step-function Treasury yield (`3.5%` $\le 1\text{y}$ up to `4.4%` $>10\text{y}$), $u$ is annual storage/insurance cost (`0.5%` Modern/Indie to `1.2%` Golden Age), and $y$ is the scarcity convenience yield (`0.0%` Common to `4.0%` Mythic). For non-dividend physical grails with net carry $\approx 0.70\%$/yr (e.g., *Action Comics* #1 `$AC38` at $S_0 = \$5,259,540$), this produces smooth upward-sloping contango (`3M: $5,268,752.74`, `6M: $5,277,981.13`, `12M: $5,296,486.43`).

### 2.3 Credit, Fixed-Income & Private Capital (`canon-params.ts`, `canon-formulas.ts`)
- **Required Bond Yield (`requiredYield`):** $y_{\text{req}} = y_{\text{rf}}(T) + s_{\text{credit}} + s_{\text{liq}}$, where $s_{\text{credit}}$ scales from `25 bps` (Golden) to `125 bps` (Independent) and $s_{\text{liq}}$ (`bondLiquiditySpread`) adds `0–200 bps` for 30d trade depth, `0–100 bps` for float utilization, and `-25 to +50 bps` for duration.
- **Bond Pricing (`bondPrice`):** Present value of annual coupons discounted at $y_{\text{req}}$, capped at `40%` issuance (`BOND.issuanceCapFraction = 0.40`).
- **Private Capital / Citadel / Firm NAV (`canon-formulas.ts`):** $\text{NAV}_{\text{unit}} = [W(1-k)(1-d_{\text{illiq}}) + \sum q_i S_i (1-d_{\text{illiq}})] / U$.

---

## 3. Volatility Indices & Market Barometers (`CE70`, `PPIX 100`, `PPIX-COMP`, `$VPP`)

- **Index Level Identity (`indexLevel`):**
  $$I(t) = I(0) \cdot \sum_{i} w_i \frac{p_i(t)}{p_i(0)}, \qquad \sum_i w_i = 1$$
- **Four Core Barometers:**
  1. **CE70 Sovereign Index:** 70 blue-chip Platinum/Golden/Atomic/Silver seats (`ce70_equity_universe`, `ce70_index_definitions`).
  2. **PPIX 100:** 100-issue multi-era liquid benchmark across all 9 eras.
  3. **GoCollect CPI (`GC-CPI`):** Weekly third-party certified composite synced via `/api/cron/gocollect-cpi`.
  4. **PPIX Composite (`PPIX-COMP`):** Master barometer across all baseline-priced equities.
- **Volatility Gauges (`$VPP`, `$VGLD`, `$VSLV`, `$VMRV`):** Realized log-return volatility $\sigma_{\text{real}} = \sqrt{\text{Var}(\ln(p_t/p_{t-1})) \cdot A}$ floored by tier priors and amplified by **Narrative Shock** (`newsShockMultiplier`):
  $$\Lambda_{\text{eff}} = \min\left(2.5, \; 1 + \ln\left(1 + \max(0, V_{48\text{h}} - 2 \cdot \bar{V}_{\text{day}})\right)\right)$$

---

## 4. Autonomous Market Telemetry, Order Execution & `/battle` Mechanics

- **Systemic Telemetry Strip:**
  - `REGIME`: Macro state (`CALM`, `ELEVATED`, `STRESSED`) derived from composite momentum and realized volatility ($VPP \le 25$ signals `CALM`).
  - `DRAWDOWN`: Trailing peak-to-trough percentage decline across the composite index.
  - `STRESS`: Normalized $[0, 1]$ bid-ask friction and reserve-failure index (`0.124` in calm liquidity).
  - `TECTONIC`: Structural regime-shift counter (e.g., sudden CGC 9.8 census dilution waves).
- **Order Book & Position Tables:** Player and autonomous market-maker activity settles across `player_orders`, `player_order_fills`, `player_holdings`, `player_asset_positions`, `player_equity_positions`, and `cbse_order_book_levels`, with fund redemption gating $g = \min(1, \text{LC} / V_R)$ when redemptions exceed liquidity capacity (`FUND.haircut[state]`).
- **Battle Arena (`/battle`):** Matches character/issue power and market-cap profiles using canonical era, scarcity, and universe footprint weights (`lib/assets/universe-footprints.ts`).

---

# Back Matter: Reader Redemption & 30-Day Pro Trial

> ### Enter the Secular Temple of Audited Ledgers (`PANELPROFITS30`)
>
> Readers of the **Annotated Study Paperback** (`$19.99`) and **Hardcover Textbook Collector's Edition** (`$49.99`) receive an automatic **30-day Panel Profits Pro trial** wired directly to the live 341,596-issue engine behind this four-volume series.
>
> - **Promo / Trial Code:** `PANELPROFITS30`
> - **Redeem Online:** [https://comicbookstockexchange.com](https://comicbookstockexchange.com) (or [https://onrender.com](https://onrender.com))
> - **Included Pro Capabilities:** Unlimited 115-Slot CGC Census Tear Sheets, Interactive EV Grading Simulator, 4-Tab Market Screeners (`/screeners`), Mobile Bin Radar (`/bin-radar`), Portfolio Scarcity Audit (`/portfolio-audit`), and automated Target Buy Price Watchlist Alerts (`/watchlist`).
