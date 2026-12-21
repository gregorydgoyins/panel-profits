import { createCleanReadOnlyServerClient } from "@/lib/supabase/admin";

export interface FirmVaultPolicy {
  firmId: string;
  targetAumUsd: number;
  comicAllocationPct: number;
  targetComicVaultUsd: number;
  specialization: string | null;
  assetClassRatings: Record<string, string>;
}

export interface VaultSnapshot {
  registeredIssueCount: number;
  registryRows: number;
  physicalCustodyStatus: string;
  modeledPositionRows: number;
  modeledFirmCount: number;
  modeledComicVaultUsd: number;
  assetClassCount: number;
  supplyEstimatedRows: number;
  supplyUnmeasuredRows: number;
  firmPolicies: FirmVaultPolicy[];
}

export async function getVaultSnapshot(): Promise<VaultSnapshot> {
  const db = createCleanReadOnlyServerClient();
  const [{ data: vault }, { count: registryRows }, { count: modeledPositionRows }, { count: modeledFirmCount }, { count: assetClassCount }, { count: supplyEstimatedRows }, { count: supplyUnmeasuredRows }, { data: policies }] = await Promise.all([
    db.from("cbse_central_vaults").select("registered_instrument_count, physical_custody_status").eq("vault_code", "CBSE_IMF").maybeSingle(),
    db.from("cbse_vault_equity_registry").select("id", { count: "exact", head: true }),
    db.from("cbse_firm_vault_positions").select("id", { count: "exact", head: true }),
    db.from("cbse_firm_vault_policies").select("firm_id", { count: "exact", head: true }),
    db.from("cbse_asset_classes").select("asset_class_id", { count: "exact", head: true }),
    db.from("cbse_vault_equity_registry").select("id", { count: "exact", head: true }).neq("supply_estimate_method", "UNMEASURED"),
    db.from("cbse_vault_equity_registry").select("id", { count: "exact", head: true }).eq("supply_estimate_method", "UNMEASURED"),
    db.from("cbse_firm_vault_policies").select("firm_id,target_aum_usd,comic_allocation_pct,target_comic_vault_usd,specialization,asset_class_ratings").order("target_aum_usd", { ascending: false }),
  ]);

  const firmPolicies = (policies || []).map((policy) => ({
    firmId: policy.firm_id,
    targetAumUsd: Number(policy.target_aum_usd || 0),
    comicAllocationPct: Number(policy.comic_allocation_pct || 0),
    targetComicVaultUsd: Number(policy.target_comic_vault_usd || 0),
    specialization: policy.specialization,
    assetClassRatings: (policy.asset_class_ratings || {}) as Record<string, string>,
  }));

  return {
    registeredIssueCount: Number(vault?.registered_instrument_count || 0),
    registryRows: registryRows || 0,
    physicalCustodyStatus: vault?.physical_custody_status || "UNMEASURED",
    modeledPositionRows: modeledPositionRows || 0,
    modeledFirmCount: modeledFirmCount || 0,
    modeledComicVaultUsd: firmPolicies.reduce((sum, policy) => sum + policy.targetComicVaultUsd, 0),
    assetClassCount: assetClassCount || 0,
    supplyEstimatedRows: supplyEstimatedRows || 0,
    supplyUnmeasuredRows: supplyUnmeasuredRows || 0,
    firmPolicies,
  };
}

