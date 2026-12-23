# Quantitative Methodology & Simulation Rules Appendix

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
