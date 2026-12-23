# Chapter 1: The Grading Arbitrage & Expected Value Playbook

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
