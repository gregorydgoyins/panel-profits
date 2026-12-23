# Exchange, Derivatives & Market Telemetry Simulation Rules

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
