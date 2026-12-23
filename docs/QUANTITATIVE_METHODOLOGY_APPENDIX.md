# Appendix: Quantitative Supply, Survival & Latent Scarcity Methodology

## 1. The Nine-Era Physical Survival Taxonomy

To estimate surviving physical supply from gross print runs without conflating wholesale newsstand returns with post-sale household attrition, the Panel Profits supply engine models survival across two independent, sequential stages:

$$S_{\text{total}, e} = (1 - R_e) \times (1 - D_e)$$

where:
- $R_e$ is the **wholesale newsstand return rate** (unsold copies pulped or stripped by distributors before reaching retail collectors).
- $D_e$ is the **post-sale physical attrition rate** (copies lost to paper drives, discarding, water/sun damage, or non-archival storage after purchase).
- $\phi_e$ is the **era 9.8 Near Mint/Mint yield prior** representing the fraction of net distributed supply capable of achieving CGC 9.8 preservation under archival conditions.

| Era | Publication Window | Wholesale Return ($R_e$) | Post-Sale Attrition ($D_e$) | Net Survival ($S_{\text{total}, e}$) | 9.8 Yield Prior ($\phi_e$) |
|---|---|---:|---:|---:|---:|
| **Platinum** | `< 1938` | `0.65` | `0.90` | `3.50%` | `0.0005` |
| **Golden** | `1938–1945` | `0.28` | `0.92` | `5.76%` | `0.0010` |
| **Atomic** | `1946–1955` | `0.35` | `0.88` | `7.80%` | `0.0015` |
| **Silver** | `1956–1969` | `0.44` | `0.80` | `11.20%` | `0.0035` |
| **Bronze** | `1970–1983` | `0.48` | `0.55` | `23.40%` | `0.0250` |
| **Copper** | `1984–1991` | `0.22` | `0.13` | `67.86%` | `0.1400` |
| **Modern** | `1992–2001` | `0.08` | `0.08` | `84.64%` | `0.3800` |
| **Independent** | `2002–2016` | `0.03` | `0.04` | `93.12%` | `0.4800` |
| **Post-Modern** | `2017–present` | `0.01` | `0.02` | `97.02%` | `0.5500` |

### Direct Market Non-Returnability Override (1973–Present)
Beginning with the emergence of the non-returnable Direct Market in `1973`, copies sold through comic specialty shops (`edition_scope = 'DIRECT'`) carried no wholesale return privilege. For all `DIRECT` editions with `publication_year >= 1973`, the model sets $R_{\text{effective}} = 0.0$ while preserving $D_e$, yielding:

$$S_{\text{direct}, e} = 1 - D_e$$

---

## 2. Edition-Level Channel Allocation Multipliers

Parent print-run disclosures typically aggregate total North American production across distribution channels. To prevent double-counting or misallocating parent print runs onto scarce specialty variants, each issue row is classified into a canonical `edition_scope` and assigned an empirical channel allocation share:

- **Direct Market (`DIRECT`) & US Newsstand (`NEWSSTAND`):** Allocated according to historical era channel splits (e.g., 1973–1983 Direct ramp, 1984–1991 Copper parity shift, and 1992+ Direct Market dominance).
- **Canadian Price Variants (`CANADIAN_PRICE_VARIANT`):** Allocated at **`0.049`** (4.9% of parent print run), reflecting bilingual/Canadian newsstand distribution share.
- **Mark Jewelers Inserts (`MARK_JEWELERS`):** Allocated at **`0.015`** (1.5% of parent print run), reflecting U.S. military base PX/BX newsstand distribution.
- **Whitman Multi-Packs (`WHITMAN`):** Allocated at **`0.025`** (2.5% of parent print run), reflecting pre-bagged retail department store distribution.

Using the edition's allocated gross print run ($G_{\text{edition}}$), net distributed supply is $N_{\text{edition}} = \text{round}(G_{\text{edition}} \times (1 - R_{\text{effective}}))$, and central surviving physical copies are $C_{\text{central}} = \text{round}(G_{\text{edition}} \times S_{\text{effective}})$ with $\pm 15\%$ scenario bounds (`est_surviving_low`, `est_surviving_high`).

---

## 3. The 115-Slot CGC Census Matrix & Latent Supply Estimation

Third-party grading population reports are ingested across a normalized **115-slot matrix** consisting of:
- **23 Grade Tiers:** `10.0`, `9.9`, `9.8`, `9.6`, `9.4`, `9.2`, `9.0`, `8.5`, `8.0`, `7.5`, `7.0`, `6.5`, `6.0`, `5.5`, `5.0`, `4.5`, `4.0`, `3.5`, `3.0`, `2.5`, `2.0`, `1.5`, and `1.0/0.5`.
- **5 Label Categories:** `Universal`, `Signature Series`, `Qualified`, `Restored`, and `Conserved`.

Unrecorded non-Universal grade-level breakdowns are stored explicitly as `NULL` rather than fabricated zeros. From the census matrix, the model derives:

1. **Empirical 9.8 Grade Yield (`cgc_98_grade_yield_pct`):**
   $$\text{Yield}_{9.8} = \frac{\text{Effective CGC 9.8 Count}}{\text{Effective CGC Total Graded}} \times 100$$
2. **Theoretical 9.8 Pool (`edition_theoretical_98_pool`):**
   $$\text{Pool}_{9.8} = \text{round}(N_{\text{edition}} \times \phi_e \times \alpha_{\text{physical}}), \quad \alpha_{\text{physical}} = 1.00$$
3. **Lower-Bound Ungraded Latent 9.8 Supply (`edition_latent_98_lower_bound`):**
   $$\text{Latent}_{9.8} = \max\left(0, \; \text{Pool}_{9.8} - \text{CGC}_{9.8}\right)$$

---

## 4. Epistemic Provenance & Auditability Standards

Every print-run figure and derived metric carries an explicit epistemic classification so downstream valuation engines and collectors never confuse empirical disclosures with modeled priors:

- **`REPORTED`:** Primary publisher statements, USPS Form 3526 Statements of Ownership, or named distributor order reports (e.g., Diamond/Comichron).
- **`DERIVED`:** Quantitative interpolations anchored to known print-run figures for adjacent issues within the same series.
- **`MODELED`:** Era-calibrated prior estimates applied when no issue-specific or adjacent-series print-run disclosure exists.
- **`UNAVAILABLE`:** Left `NULL` when no verifiable record exists; missing figures are never fabricated.

All **341,596 cataloged issue rows** in `panel_profits_supply_model_v5` are sealed with a deterministic 64-character **`full_row_sha256`** digest computed over all material fields, paired with transactional import manifests (`panel_profits_import_manifests_v5`) and `COALESCE` / `NULL` integrity constraints.
