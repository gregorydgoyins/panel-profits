# Panel Profits: Quantitative Comic Equity & Scarcity Manuscript Index

## Narrative Chapters
1. **[Chapter 1: The Grading Arbitrage & Expected Value Playbook](CHAPTER_01_GRADING_EV_PLAYBOOK.md)**
   - Why naive `9.8 - Raw - $45` subtraction fails on condition-sensitive keys (*Invincible* #87 at 9.5% yield, *Spider-Verse* #6 at 8.3% yield), the conditional Near-Mint+ (`9.2–9.8`) EV simulation (`simulate_cgc_grading_ev`), worked empirical case studies, and the Show & Convention Bin Radar ($B_{\max}$) rule.
2. **[Chapter 2: Variant & Newsstand Micro-Economics](CHAPTER_02_VARIANT_NEWSSTAND_ECONOMICS.md)**
   - Deconstructing the Parent-Print-Run Fallacy, historical Direct vs. Newsstand channel splits (1973–present), Canadian Price Variants (`0.049`), Whitman (`0.025`), Mark Jewelers (`0.015`), the 4-edition *Amazing Spider-Man* #252 case study, and the Mispricing Opportunity Score ($\text{MOS}$).
3. **[Chapter 3: Reading the Tape — Comic Equity Indices, Volatility & Market Regimes](CHAPTER_03_INDICES_VOLATILITY_REGIMES.md)**
   - The four core market barometers (`CE70`, `PPIX 100`, `GoCollect CPI`, `PPIX Composite`), volatility gauges (`$VPP`, `$VGLD`, `$VSLV`, `$VMRV`), and the 4-part Market Telemetry Strip (`REGIME`, `DRAWDOWN`, `STRESS`, `TECTONIC`).
4. **[Chapter 4: Comic Derivatives — Pricing Time, Catalyst Risk & Forward Carry with Options and Futures](CHAPTER_04_COMIC_DERIVATIVES_FUTURES_OPTIONS.md)**
   - Cost-of-carry forward pricing ($\text{NAV}_T = S_0 \cdot e^{(r+u-y)T}$) with the live `$AC38` (*Action Comics* #1) term structure, plus 30-day Calls and Puts (`lib/assets/option-chain.ts`) for catalyst positioning and census-dilution hedging.

## Technical Appendices
- **[Appendix A: Quantitative Methodology & Simulation Rules](QUANTITATIVE_METHODOLOGY_APPENDIX.md)**
  - Nine-era two-stage physical survival model ($S_{\text{total},e} = (1 - R_e)(1 - D_e)$), edition allocation multipliers, 115-slot CGC census tensor, EV & Bin Radar formulas, Scarcity Value Score, and cryptographic SHA-256 provenance standards.
- **[Appendix B: Exchange, Derivatives & Market Telemetry Simulation Rules](EXCHANGE_AND_DERIVATIVES_SIM_RULES.md)**
  - Source ladder & baseline valuation rules, Black–Scholes option-chain kernel, futures carry, fixed-income/credit spreads, index divisor & volatility shock math, and autonomous order-book/telemetry rules.
