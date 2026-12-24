import { getEquityContracts } from "@/lib/equity/queries";
import { getSovereignEquities } from "@/lib/equity/canonical-equities";
import { calculateMarketIndices } from "@/lib/market/indices";
import { EquitiesTradingFloor, type EquitySupplyBadge } from "@/components/equity/equities-trading-floor";
import { CandlestickChart } from "lucide-react";
import ConstellationExchangeBanner from "@/components/constellation/ConstellationExchangeBanner";
import { getVaultSnapshot } from "@/lib/equity/vault";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const revalidate = 120;

export default async function EquitiesPage() {
  const adminSupabase = createAdminServerClient();
  const [contracts, equities, indices, vault] = await Promise.all([
    getEquityContracts(),
    getSovereignEquities(120),
    calculateMarketIndices(),
    getVaultSnapshot(),
  ]);

  const supplyMap: Record<string, EquitySupplyBadge> = {};
  if (equities.length > 0) {
    const idCandidates = Array.from(
      new Set(
        equities
          .flatMap((e) => [
            String(e.id || "").replace(/^pc_/, ""),
            String(e.canonicalIssueId || "").replace(/^pc_/, ""),
          ])
          .filter(Boolean)
      )
    );
    const seriesList = Array.from(
      new Set(equities.map((e) => e.series).filter(Boolean))
    );

    const [byIdRes, bySeriesRes] = await Promise.all([
      idCandidates.length > 0
        ? adminSupabase
            .from("panel_profits_scarcity_roi_mv5")
            .select(
              "issue_id, market_asset_id, series, issue_number, scarcity_tier, edition_theoretical_98_pool, cgc_98_grade_yield_pct"
            )
            .in("issue_id", idCandidates)
        : Promise.resolve({ data: [] }),
      seriesList.length > 0
        ? adminSupabase
            .from("panel_profits_scarcity_roi_mv5")
            .select(
              "issue_id, market_asset_id, series, issue_number, scarcity_tier, edition_theoretical_98_pool, cgc_98_grade_yield_pct"
            )
            .in("series", seriesList.slice(0, 80))
            .eq("edition_scope", "DIRECT")
            .limit(300)
        : Promise.resolve({ data: [] }),
    ]);

    const byIdMap = new Map<string, Record<string, unknown>>();
    const bySeriesIssueMap = new Map<string, Record<string, unknown>>();

    for (const row of [
      ...((byIdRes.data || []) as Record<string, unknown>[]),
      ...((bySeriesRes.data || []) as Record<string, unknown>[]),
    ]) {
      const iid = String(row.issue_id || "");
      const maid = String(row.market_asset_id || "").replace(/^pc_/, "");
      if (iid) byIdMap.set(iid, row);
      if (maid) byIdMap.set(maid, row);
      const skey = `${String(row.series || "").toLowerCase()}#${String(row.issue_number || "").replace(/^#/, "")}`;
      if (!bySeriesIssueMap.has(skey)) {
        bySeriesIssueMap.set(skey, row);
      }
    }

    for (const eq of equities) {
      const cleanId = String(eq.id || "").replace(/^pc_/, "");
      const cleanCanon = String(eq.canonicalIssueId || "").replace(/^pc_/, "");
      const skey = `${eq.series.toLowerCase()}#${String(eq.issueNumber || "").replace(/^#/, "")}`;
      const hit = byIdMap.get(cleanId) || byIdMap.get(cleanCanon) || bySeriesIssueMap.get(skey);
      if (hit) {
        supplyMap[eq.id] = {
          scarcityTier: hit.scarcity_tier ? String(hit.scarcity_tier) : null,
          pool98:
            hit.edition_theoretical_98_pool !== null && hit.edition_theoretical_98_pool !== undefined
              ? Number(hit.edition_theoretical_98_pool)
              : null,
          yieldPct:
            hit.cgc_98_grade_yield_pct !== null && hit.cgc_98_grade_yield_pct !== undefined
              ? Number(hit.cgc_98_grade_yield_pct)
              : null,
        };
      }
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Institutional Header */}
      <header className="border-b border-slate-800 pb-7">
        <p className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] text-emerald-300">
          <CandlestickChart className="h-3.5 w-3.5" /> Equity Desk / Sovereign Comic Exchange
        </p>
        <h1 className="mt-3 text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
          Comic Equities Trading Floor
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
          Continuous price discovery, sovereign equity surveillance, and verified transaction clearing across all publishing eras. Incorporating real-time auction hammers, institutional float liquidity, and the curated CE70 benchmark index.
        </p>
      </header>

      {/* Constellation Macro Radar Bridge */}
      <ConstellationExchangeBanner />

      <section className="rounded-xl border border-cyan-500/30 bg-[#070A11] p-5 shadow-lg">
        <div className="flex flex-col gap-2 border-b border-slate-800 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.28em] text-cyan-400">CBSE IMF / Central Vault</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-100">Issue custody and firm inventory</h2>
            <p className="mt-1 max-w-3xl text-xs leading-6 text-slate-400">
              {vault.registryRows.toLocaleString()} issues are registered from the Supabase comic universe. Supply is estimated per issue from print-run/Comichron evidence, CGC census lower bounds, and an explicitly labeled survivorship or catalog proxy where direct float data is absent. {vault.supplyEstimatedRows.toLocaleString()} issues have a derived supply range; physical custody remains {vault.physicalCustodyStatus.toLowerCase()} until custody records are loaded.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-5 text-right text-xs">
            <div><span className="block text-slate-500">Firms</span><span className="text-slate-100">{vault.modeledFirmCount}</span></div>
            <div><span className="block text-slate-500">Modeled comic vault</span><span className="text-slate-100">${(vault.modeledComicVaultUsd / 1e9).toFixed(1)}B</span></div>
            <div><span className="block text-slate-500">Supply ranges</span><span className="text-slate-100">{vault.supplyEstimatedRows.toLocaleString()}</span></div>
          </div>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-[10px] uppercase tracking-widest text-slate-500"><tr><th className="px-3 py-2">Firm</th><th className="px-3 py-2 text-right">AUM</th><th className="px-3 py-2 text-right">Comic allocation</th><th className="px-3 py-2">Specialization</th></tr></thead>
            <tbody>{vault.firmPolicies.map((policy) => <tr key={policy.firmId} className="border-b border-slate-900 last:border-0"><td className="px-3 py-2 font-mono text-cyan-300">{policy.firmId}</td><td className="px-3 py-2 text-right text-slate-300">${(policy.targetAumUsd / 1e9).toFixed(1)}B</td><td className="px-3 py-2 text-right text-slate-300">{policy.comicAllocationPct.toFixed(0)}%</td><td className="px-3 py-2 text-slate-400">{policy.specialization || "Profile not specified"}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      {/* Trading Floor Component */}
      <EquitiesTradingFloor
        initialEquities={equities}
        contracts={contracts}
        indices={indices}
        supplyMap={supplyMap}
      />
    </main>
  );
}
