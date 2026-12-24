import { createAdminServerClient } from "@/lib/supabase/admin";
import { getPanelTelemetry } from "@/lib/panel-profits/queries";
import { getMarketIntelligence } from "@/lib/dashboard/queries";
import type { LabMode } from "./exam-domains";

export interface LiveWarehouseExample {
  issueId: string;
  series: string;
  issueNumber: string;
  publicationYear: number;
  eraName: string;
  editionScope: string;
  grossPrinted: number | null;
  effectiveCgc98: number | null;
  theoretical98Pool: number | null;
  yieldPct: number | null;
  avg98Price: number | null;
  metricLabel?: string;
  metricValue?: string;
  href: string;
}

export interface LiveCrossAssetInstrument {
  id: string;
  label: string;
  sublabel: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  href: string;
}

export async function getQuantModuleWarehouseExamples(
  moduleSlug: string
): Promise<LiveWarehouseExample[]> {
  try {
    const db = createAdminServerClient();

    if (moduleSlug === "golden-atomic-age-attrition") {
      const [goldRes, atomRes] = await Promise.all([
        db.rpc("screen_cross_era_index", { p_era: "Golden", p_limit: 3 }),
        db.rpc("screen_cross_era_index", { p_era: "Atomic", p_limit: 3 }),
      ]);
      const combined = [
        ...(Array.isArray(goldRes.data) ? goldRes.data : []),
        ...(Array.isArray(atomRes.data) ? atomRes.data : []),
      ];
      if (combined.length > 0) {
        return combined.slice(0, 6).map((r: any) => ({
          issueId: String(r.issue_id),
          series: String(r.series),
          issueNumber: String(r.issue_number || ""),
          publicationYear: Number(r.publication_year),
          eraName: String(r.era_name || ""),
          editionScope: String(r.edition_scope || "DIRECT"),
          grossPrinted: r.parent_gross_printed != null ? Number(r.parent_gross_printed) : null,
          effectiveCgc98: r.effective_cgc_98 != null ? Number(r.effective_cgc_98) : null,
          theoretical98Pool:
            r.edition_theoretical_98_pool != null ? Number(r.edition_theoretical_98_pool) : null,
          yieldPct: r.cgc_98_grade_yield_pct != null ? Number(r.cgc_98_grade_yield_pct) : null,
          avg98Price: r.avg_cgc_98_price != null ? Number(r.avg_cgc_98_price) : null,
          metricLabel: "SVS",
          metricValue:
            r.scarcity_value_score != null ? Number(r.scarcity_value_score).toFixed(1) : "—",
          href: `/comics/${r.issue_id}#supply-tear-sheet`,
        }));
      }
    }

    if (moduleSlug === "silver-bronze-structural-break") {
      const [silRes, broRes] = await Promise.all([
        db.rpc("screen_grading_arbitrage", { p_era: "Silver", p_limit: 3 }),
        db.rpc("screen_grading_arbitrage", { p_era: "Bronze", p_limit: 3 }),
      ]);
      const combined = [
        ...(Array.isArray(silRes.data) ? silRes.data : []),
        ...(Array.isArray(broRes.data) ? broRes.data : []),
      ];
      if (combined.length > 0) {
        return combined.slice(0, 6).map((r: any) => ({
          issueId: String(r.issue_id),
          series: String(r.series),
          issueNumber: String(r.issue_number || ""),
          publicationYear: Number(r.publication_year),
          eraName: String(r.era_name || ""),
          editionScope: String(r.edition_scope || "DIRECT"),
          grossPrinted: r.parent_gross_printed != null ? Number(r.parent_gross_printed) : null,
          effectiveCgc98: r.effective_cgc_98 != null ? Number(r.effective_cgc_98) : null,
          theoretical98Pool:
            r.edition_theoretical_98_pool != null ? Number(r.edition_theoretical_98_pool) : null,
          yieldPct: r.cgc_98_grade_yield_pct != null ? Number(r.cgc_98_grade_yield_pct) : null,
          avg98Price: r.avg_cgc_98_price != null ? Number(r.avg_cgc_98_price) : null,
          metricLabel: "Net Spread",
          metricValue:
            r.net_grading_spread_usd != null
              ? `$${Number(r.net_grading_spread_usd).toLocaleString("en-US")}`
              : "—",
          href: `/comics/${r.issue_id}#supply-tear-sheet`,
        }));
      }
    }

    if (moduleSlug === "copper-modern-sleepers") {
      const { data } = await db.rpc("screen_condition_sleepers", {
        p_era: null,
        p_limit: 6,
      });
      if (Array.isArray(data) && data.length > 0) {
        return data.map((r: any) => ({
          issueId: String(r.issue_id),
          series: String(r.series),
          issueNumber: String(r.issue_number || ""),
          publicationYear: Number(r.publication_year),
          eraName: String(r.era_name || ""),
          editionScope: String(r.edition_scope || "DIRECT"),
          grossPrinted: r.parent_gross_printed != null ? Number(r.parent_gross_printed) : null,
          effectiveCgc98: r.effective_cgc_98 != null ? Number(r.effective_cgc_98) : null,
          theoretical98Pool:
            r.edition_theoretical_98_pool != null ? Number(r.edition_theoretical_98_pool) : null,
          yieldPct: r.cgc_98_grade_yield_pct != null ? Number(r.cgc_98_grade_yield_pct) : null,
          avg98Price: r.avg_cgc_98_price != null ? Number(r.avg_cgc_98_price) : null,
          metricLabel: "9.8 Yield",
          metricValue:
            r.cgc_98_grade_yield_pct != null
              ? `${Number(r.cgc_98_grade_yield_pct).toFixed(1)}%`
              : "—",
          href: `/comics/${r.issue_id}#supply-tear-sheet`,
        }));
      }
    }

    if (moduleSlug === "edition-channel-multipliers" || moduleSlug === "cpv-and-specialty-inserts") {
      const { data } = await db.rpc("screen_edition_mispricings", {
        p_era: null,
        p_limit: moduleSlug === "cpv-and-specialty-inserts" ? 12 : 5,
      });
      if (Array.isArray(data) && data.length > 0) {
        const sorted =
          moduleSlug === "cpv-and-specialty-inserts"
            ? [...data].sort((a: any, b: any) => {
                const isSpec = (s: string) =>
                  ["CANADIAN_PRICE_VARIANT", "MARK_JEWELERS", "WHITMAN"].includes(s) ? 0 : 1;
                return isSpec(a.edition_scope) - isSpec(b.edition_scope);
              })
            : data;
        return sorted.slice(0, 6).map((r: any) => ({
          issueId: String(r.issue_id),
          series: String(r.series),
          issueNumber: String(r.issue_number || ""),
          publicationYear: Number(r.publication_year),
          eraName: String(r.era_name || ""),
          editionScope: String(r.edition_scope || "DIRECT"),
          grossPrinted: r.parent_gross_printed != null ? Number(r.parent_gross_printed) : null,
          effectiveCgc98: r.effective_cgc_98 != null ? Number(r.effective_cgc_98) : null,
          theoretical98Pool:
            r.edition_theoretical_98_pool != null ? Number(r.edition_theoretical_98_pool) : null,
          yieldPct: r.cgc_98_grade_yield_pct != null ? Number(r.cgc_98_grade_yield_pct) : null,
          avg98Price: r.avg_cgc_98_price != null ? Number(r.avg_cgc_98_price) : null,
          metricLabel: "MOS",
          metricValue:
            r.mispricing_opportunity_score != null
              ? `${Number(r.mispricing_opportunity_score).toFixed(2)}×`
              : "—",
          href: `/comics/${r.issue_id}#supply-tear-sheet`,
        }));
      }
    }

    if (moduleSlug === "conditional-ev-grading-bmax") {
      const { data } = await db.rpc("screen_grading_arbitrage", {
        p_era: null,
        p_limit: 5,
      });
      if (Array.isArray(data) && data.length > 0) {
        return data.map((r: any) => ({
          issueId: String(r.issue_id),
          series: String(r.series),
          issueNumber: String(r.issue_number || ""),
          publicationYear: Number(r.publication_year),
          eraName: String(r.era_name || ""),
          editionScope: String(r.edition_scope || "DIRECT"),
          grossPrinted: r.parent_gross_printed != null ? Number(r.parent_gross_printed) : null,
          effectiveCgc98: r.effective_cgc_98 != null ? Number(r.effective_cgc_98) : null,
          theoretical98Pool:
            r.edition_theoretical_98_pool != null ? Number(r.edition_theoretical_98_pool) : null,
          yieldPct: r.cgc_98_grade_yield_pct != null ? Number(r.cgc_98_grade_yield_pct) : null,
          avg98Price: r.avg_cgc_98_price != null ? Number(r.avg_cgc_98_price) : null,
          metricLabel: "Net Spread",
          metricValue:
            r.net_grading_spread_usd != null
              ? `$${Number(r.net_grading_spread_usd).toLocaleString("en-US")}`
              : "—",
          href: `/comics/${r.issue_id}#supply-tear-sheet`,
        }));
      }
    }

    // Default for nine-era-physical-survival, cgc-115-slot-census-matrix, portfolio-scarcity-scoring, comic-equities-and-derivatives
    const { data } = await db.rpc("screen_cross_era_index", {
      p_era: null,
      p_limit: 5,
    });
    if (Array.isArray(data) && data.length > 0) {
      return data.map((r: any) => ({
        issueId: String(r.issue_id),
        series: String(r.series),
        issueNumber: String(r.issue_number || ""),
        publicationYear: Number(r.publication_year),
        eraName: String(r.era_name || ""),
        editionScope: String(r.edition_scope || "DIRECT"),
        grossPrinted: r.parent_gross_printed != null ? Number(r.parent_gross_printed) : null,
        effectiveCgc98: r.effective_cgc_98 != null ? Number(r.effective_cgc_98) : null,
        theoretical98Pool:
          r.edition_theoretical_98_pool != null ? Number(r.edition_theoretical_98_pool) : null,
        yieldPct: r.cgc_98_grade_yield_pct != null ? Number(r.cgc_98_grade_yield_pct) : null,
        avg98Price: r.avg_cgc_98_price != null ? Number(r.avg_cgc_98_price) : null,
        metricLabel: "SVS",
        metricValue:
          r.scarcity_value_score != null ? Number(r.scarcity_value_score).toFixed(1) : "—",
        href: `/comics/${r.issue_id}#supply-tear-sheet`,
      }));
    }

    return [];
  } catch (err) {
    console.warn("Quant module warehouse examples unavailable:", err);
    return [];
  }
}

export async function getCrossAssetDeskInstruments(
  labMode: LabMode
): Promise<LiveCrossAssetInstrument[]> {
  try {
    const db = createAdminServerClient();
    const results: LiveCrossAssetInstrument[] = [];

    if (labMode === "RISK_VAR_SHARPE" || labMode === "WEALTH_AFTER_TAX") {
      const [{ indices }, { data: indexRows }] = await Promise.all([
        getPanelTelemetry(),
        db.rpc("screen_cross_era_index", { p_era: null, p_limit: 3 }),
      ]);

      for (const idx of indices.slice(0, 3)) {
        results.push({
          id: `idx-${idx.index_id}`,
          label: idx.index_name,
          sublabel: `${idx.index_type} · ${idx.constituent_count ?? "—"} constituents`,
          primaryMetricLabel: "Index Level",
          primaryMetricValue:
            idx.current_value != null ? Number(idx.current_value).toFixed(2) : "Unpriced",
          secondaryMetricLabel: "Base",
          secondaryMetricValue:
            idx.base_value != null ? Number(idx.base_value).toFixed(2) : "—",
          href: "/analysis",
        });
      }

      if (Array.isArray(indexRows)) {
        for (const r of indexRows.slice(0, 3) as any[]) {
          results.push({
            id: `v5-${r.issue_id}`,
            label: `${r.series} #${r.issue_number} (${r.publication_year})`,
            sublabel: `${r.era_name} · ${r.edition_scope}`,
            primaryMetricLabel: "CGC 9.8 Avg",
            primaryMetricValue:
              r.avg_cgc_98_price != null
                ? `$${Number(r.avg_cgc_98_price).toLocaleString("en-US")}`
                : "—",
            secondaryMetricLabel: "9.8 Pool",
            secondaryMetricValue:
              r.edition_theoretical_98_pool != null
                ? Number(r.edition_theoretical_98_pool).toLocaleString("en-US")
                : "—",
            href: `/comics/${r.issue_id}#supply-tear-sheet`,
          });
        }
      }
      return results;
    }

    if (labMode === "FINRA_BOND_PARITY") {
      const [assets, { data: arbRows }] = await Promise.all([
        getMarketIntelligence(3),
        db.rpc("screen_grading_arbitrage", { p_era: null, p_limit: 3 }),
      ]);

      for (const asset of (assets || []).slice(0, 3)) {
        results.push({
          id: `eq-${asset.id}`,
          label: `${asset.series}${asset.issueNumber ? ` #${asset.issueNumber}` : ""}`,
          sublabel: `${asset.publisher || "Canonical"} · ${asset.source || "PP"}`,
          primaryMetricLabel: "Index FMV",
          primaryMetricValue:
            asset.indexValue != null && Number(asset.indexValue) > 0
              ? `$${Number(asset.indexValue).toLocaleString("en-US")}`
              : "Unpriced",
          secondaryMetricLabel: "Float Qty",
          secondaryMetricValue:
            asset.quantity != null ? Number(asset.quantity).toLocaleString("en-US") : "—",
          href: `/comics/${asset.id}`,
        });
      }

      if (Array.isArray(arbRows)) {
        for (const r of arbRows.slice(0, 3) as any[]) {
          results.push({
            id: `arb-${r.issue_id}`,
            label: `${r.series} #${r.issue_number} (${r.publication_year})`,
            sublabel: `${r.era_name} · ${r.edition_scope}`,
            primaryMetricLabel: "Net Spread",
            primaryMetricValue:
              r.net_grading_spread_usd != null
                ? `$${Number(r.net_grading_spread_usd).toLocaleString("en-US")}`
                : "—",
            secondaryMetricLabel: "9.8 Yield",
            secondaryMetricValue:
              r.cgc_98_grade_yield_pct != null
                ? `${Number(r.cgc_98_grade_yield_pct).toFixed(1)}%`
                : "—",
            href: `/comics/${r.issue_id}#supply-tear-sheet`,
          });
        }
      }
      return results;
    }

    // CFA_TVM_NPV & valuation tracks
    const [{ data: mispricings }, { data: crossEra }] = await Promise.all([
      db.rpc("screen_edition_mispricings", { p_era: null, p_limit: 3 }),
      db.rpc("screen_cross_era_index", { p_era: null, p_limit: 3 }),
    ]);

    for (const r of (Array.isArray(mispricings) ? mispricings : []).slice(0, 3) as any[]) {
      results.push({
        id: `mos-${r.issue_id}`,
        label: `${r.series} #${r.issue_number} (${r.publication_year})`,
        sublabel: `${r.era_name} · ${r.edition_scope}`,
        primaryMetricLabel: "MOS Multiple",
        primaryMetricValue:
          r.mispricing_opportunity_score != null
            ? `${Number(r.mispricing_opportunity_score).toFixed(2)}×`
            : "—",
        secondaryMetricLabel: "CGC 9.8 Avg",
        secondaryMetricValue:
          r.avg_cgc_98_price != null
            ? `$${Number(r.avg_cgc_98_price).toLocaleString("en-US")}`
            : "—",
        href: `/comics/${r.issue_id}#supply-tear-sheet`,
      });
    }

    for (const r of (Array.isArray(crossEra) ? crossEra : []).slice(0, 3) as any[]) {
      results.push({
        id: `ce-${r.issue_id}`,
        label: `${r.series} #${r.issue_number} (${r.publication_year})`,
        sublabel: `${r.era_name} · ${r.edition_scope}`,
        primaryMetricLabel: "9.8 Pool",
        primaryMetricValue:
          r.edition_theoretical_98_pool != null
            ? Number(r.edition_theoretical_98_pool).toLocaleString("en-US")
            : "—",
        secondaryMetricLabel: "CGC 9.8 Avg",
        secondaryMetricValue:
          r.avg_cgc_98_price != null
            ? `$${Number(r.avg_cgc_98_price).toLocaleString("en-US")}`
            : "—",
        href: `/comics/${r.issue_id}#supply-tear-sheet`,
      });
    }

    return results;
  } catch (err) {
    console.warn("Cross-asset desk instruments unavailable:", err);
    return [];
  }
}
