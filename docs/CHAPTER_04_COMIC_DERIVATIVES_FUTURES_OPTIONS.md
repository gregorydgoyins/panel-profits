# Chapter 4: Comic Derivatives — Pricing Time, Catalyst Risk & Forward Carry with Options and Futures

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
