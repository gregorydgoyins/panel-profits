# Chapter 2: Variant & Newsstand Micro-Economics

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
