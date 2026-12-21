import { createCleanReadOnlyServerClient } from "@/lib/supabase/admin";

export interface PlayerPosition {
  id: string;
  instrumentType: "equity" | "asset";
  instrumentId: string;
  series: string;
  issueNumber: string | null;
  grade: string;
  quantity: number;
  entryPriceUsd: number | null;
  entryFeeUsd: number;
  currentFmvUsd: number | null;
  totalMarketValue: number | null;
  unrealizedPnlUsd: number | null;
  unrealizedPnlPercent: number | null;
  priceAsOf: string | null;
  priceSource: string | null;
}

export interface PlayerTrade {
  id: string;
  clientId: string | null;
  instrumentType: "equity" | "asset";
  instrumentId: string;
  side: string;
  quantity: number;
  executionPriceUsd: number;
  grossNotionalUsd: number;
  commissionRate: number;
  commissionUsd: number;
  executedAt: string;
  notes: string | null;
}

export interface PlayerClientActivity {
  id: string;
  clientId: string;
  activityType: string;
  subject: string;
  durationMinutes: number | null;
  outcome: string | null;
  occurredAt: string;
  nextActionAt: string | null;
  instrumentId: string | null;
  quotedPriceUsd: number | null;
  quotedGrade: string | null;
  thesis: string | null;
  talkingPoints: string | null;
}

export interface PlayerClientMandate {
  id: string;
  clientId: string;
  clientName: string;
  coverageRole: string;
  clientSegment: string | null;
  clientBehaviorArchetype: string | null;
  priority: number;
  mandate: string;
  reviewCadence: string;
  notes: string | null;
  mandateLimitUsd: number | null;
  commissionRate: number;
  callsCompleted: number;
  tradesCompleted: number;
  commissionEarnedUsd: number;
  lastContactAt: string | null;
  nextReviewAt: string | null;
}

export interface PlayerClientPosition {
  id: string;
  instrumentType: "equity" | "asset";
  clientId: string;
  clientName: string;
  instrumentId: string;
  series: string;
  issueNumber: string | null;
  quantity: number;
  grade: string;
  entryPriceUsd: number;
  marketValueUsd: number;
  targetWeightPct: number;
  rationale: string | null;
}

export interface PlayerFirmContext {
  firmId: string | null;
  firmName: string | null;
  roleTitle: string | null;
  deskType: string | null;
  careerLevel: number | null;
  cashUsd: number | null;
  portfolioMarketValueUsd: number | null;
  totalAumUsd: number | null;
  totalPnlUsd: number | null;
  karma: number | null;
  stressLevel: string | null;
  reputationScore: number | null;
  positions: PlayerPosition[];
  clientBook: PlayerClientMandate[];
  trades: PlayerTrade[];
  clientActivity: PlayerClientActivity[];
  clientPositions: PlayerClientPosition[];
}

const EMPTY_CONTEXT: PlayerFirmContext = {
  firmId: null,
  firmName: null,
  roleTitle: null,
  deskType: null,
  careerLevel: null,
  cashUsd: null,
  portfolioMarketValueUsd: null,
  totalAumUsd: null,
  totalPnlUsd: null,
  karma: null,
  stressLevel: null,
  reputationScore: null,
  positions: [],
  clientBook: [],
  trades: [],
  clientActivity: [],
  clientPositions: [],
};

export async function getPlayerFirmContext(userId: string): Promise<PlayerFirmContext> {
  const db = createCleanReadOnlyServerClient();

  try {
    // 1. Real player career row, scoped to this player only.
    const { data: careerRow } = await db
      .from("player_careers")
      .select("*")
      .eq("player_id", userId)
      .maybeSingle();

    // 2. Real firm identity, resolved the same way getFirms()/getFirmDossier()
    // do (firm-prefixed identity tables) — never a hardcoded firm-name map.
    let firmName: string | null = null;
    if (careerRow?.firm_id) {
      const prefix = `${careerRow.firm_id}_`;
      const { data: identity } = await db.from(`${prefix}firm_identity`).select("*").maybeSingle();
      firmName = identity ? identity[`${prefix}firm_name`] || identity.firm_name || null : null;
    }

    // 3. Real player holdings, scoped to this player only. No fabricated
    // "sample" position is substituted when a player has none: an empty
    // portfolio is a legitimate, honest state.
    const [{ data: equityRows }, { data: assetRows }] = await Promise.all([
      db
        .from("player_equity_positions")
        .select("id, instrument_id, quantity, grade, entry_price_usd, entry_fee_usd, price_pp_id, price_snapshot_date, price_source")
        .eq("player_id", userId),
      db
        .from("player_asset_positions")
        .select("id, asset_id, asset_family, quantity, entry_price_usd, entry_fee_usd, current_value_usd, valuation_as_of, valuation_source")
        .eq("player_id", userId),
    ]);

    const instrumentIds = (equityRows || []).map((h) => h.instrument_id);
    const { data: catalogRows } = instrumentIds.length
      ? await db
          .from("ppcf_canonical_comics")
          .select("ppcf_id, series_name, issue_number")
          .in("ppcf_id", instrumentIds)
      : { data: [] };
    const catalogById = new Map((catalogRows || []).map((row) => [row.ppcf_id, row]));

    const priceIds = (equityRows || []).map((h) => h.price_pp_id).filter(Boolean);
    const { data: priceRows } = priceIds.length
      ? await db
          .from("pp_price_history")
          .select("id, pp_id, snapshot_date, pp_price_raw, pp_price_9_4, pp_price_9_6, pp_price_9_8")
          .in("pp_id", priceIds)
          .order("snapshot_date", { ascending: false })
          .order("id", { ascending: false })
      : { data: [] };
    const priceById = new Map<string, any>();
    for (const row of priceRows || []) if (!priceById.has(row.pp_id)) priceById.set(row.pp_id, row);
    const priceForGrade = (row: any, grade: string | null) => {
      if (!row) return null;
      if (grade?.includes("9.8")) return row.pp_price_9_8;
      if (grade?.includes("9.6")) return row.pp_price_9_6;
      if (grade?.includes("9.4")) return row.pp_price_9_4;
      return row.pp_price_raw;
    };

    const equityPositions: PlayerPosition[] = (equityRows || []).map((h) => ({
      id: h.id,
      instrumentType: "equity",
      instrumentId: h.instrument_id,
      series: catalogById.get(h.instrument_id)?.series_name || h.instrument_id,
      issueNumber: catalogById.get(h.instrument_id)?.issue_number || null,
      grade: h.grade || "Unpriced",
      quantity: Number(h.quantity ?? 0),
      entryPriceUsd: h.entry_price_usd == null ? null : Number(h.entry_price_usd),
      entryFeeUsd: Number(h.entry_fee_usd ?? 0),
      currentFmvUsd: priceForGrade(priceById.get(h.price_pp_id), h.grade),
      totalMarketValue: priceForGrade(priceById.get(h.price_pp_id), h.grade) == null ? null : Number(priceForGrade(priceById.get(h.price_pp_id), h.grade)) * Number(h.quantity ?? 0),
      unrealizedPnlUsd: priceForGrade(priceById.get(h.price_pp_id), h.grade) == null || h.entry_price_usd == null ? null : Number(priceForGrade(priceById.get(h.price_pp_id), h.grade)) * Number(h.quantity ?? 0) - (Number(h.entry_price_usd) * Number(h.quantity ?? 0) + Number(h.entry_fee_usd ?? 0)),
      unrealizedPnlPercent: priceForGrade(priceById.get(h.price_pp_id), h.grade) == null || h.entry_price_usd == null ? null : Number((((Number(priceForGrade(priceById.get(h.price_pp_id), h.grade)) * Number(h.quantity ?? 0)) / (Number(h.entry_price_usd) * Number(h.quantity ?? 0) + Number(h.entry_fee_usd ?? 0)) - 1) * 100).toFixed(2)),
      priceAsOf: priceById.get(h.price_pp_id)?.snapshot_date || h.price_snapshot_date || null,
      priceSource: h.price_source || null,
    }));
    const assetPositions: PlayerPosition[] = (assetRows || []).map((h) => ({
      id: h.id,
      instrumentType: "asset",
      instrumentId: h.asset_id,
      series: h.asset_id,
      issueNumber: null,
      grade: "N/A",
      quantity: Number(h.quantity ?? 0),
      entryPriceUsd: h.entry_price_usd == null ? null : Number(h.entry_price_usd),
      entryFeeUsd: Number(h.entry_fee_usd ?? 0),
      currentFmvUsd: h.current_value_usd == null ? null : Number(h.current_value_usd) / Number(h.quantity ?? 1),
      totalMarketValue: h.current_value_usd == null ? null : Number(h.current_value_usd),
      unrealizedPnlUsd: h.current_value_usd == null || h.entry_price_usd == null ? null : Number(h.current_value_usd) - (Number(h.entry_price_usd) * Number(h.quantity ?? 0) + Number(h.entry_fee_usd ?? 0)),
      unrealizedPnlPercent: h.current_value_usd == null || h.entry_price_usd == null ? null : Number(((Number(h.current_value_usd) / (Number(h.entry_price_usd) * Number(h.quantity ?? 0) + Number(h.entry_fee_usd ?? 0)) - 1) * 100).toFixed(2)),
      priceAsOf: h.valuation_as_of || null,
      priceSource: h.valuation_source || null,
    }));
    const positions: PlayerPosition[] = [...equityPositions, ...assetPositions];

    const { data: tradeRows } = await db
      .from("player_trade_ledger")
      .select("id, client_id, instrument_type, instrument_id, side, quantity, execution_price_usd, gross_notional_usd, commission_rate, commission_usd, executed_at, notes")
      .eq("player_id", userId)
      .order("executed_at", { ascending: false });
    const trades: PlayerTrade[] = (tradeRows || []).map((row) => ({
      id: row.id,
      clientId: row.client_id,
      instrumentType: row.instrument_type === "asset" ? "asset" : "equity",
      instrumentId: row.instrument_id,
      side: row.side,
      quantity: Number(row.quantity),
      executionPriceUsd: Number(row.execution_price_usd),
      grossNotionalUsd: Number(row.gross_notional_usd),
      commissionRate: Number(row.commission_rate),
      commissionUsd: Number(row.commission_usd),
      executedAt: row.executed_at,
      notes: row.notes,
    }));

    const { data: activityRows } = await db
      .from("player_client_activity")
      .select("id, client_id, activity_type, subject, duration_minutes, outcome, occurred_at, next_action_at, instrument_id, quoted_price_usd, quoted_grade, thesis, talking_points")
      .eq("player_id", userId)
      .order("occurred_at", { ascending: false });
    const clientActivity: PlayerClientActivity[] = (activityRows || []).map((row) => ({
      id: row.id,
      clientId: row.client_id,
      activityType: row.activity_type,
      subject: row.subject,
      durationMinutes: row.duration_minutes == null ? null : Number(row.duration_minutes),
      outcome: row.outcome,
      occurredAt: row.occurred_at,
      nextActionAt: row.next_action_at,
      instrumentId: row.instrument_id,
      quotedPriceUsd: row.quoted_price_usd == null ? null : Number(row.quoted_price_usd),
      quotedGrade: row.quoted_grade,
      thesis: row.thesis,
      talkingPoints: row.talking_points,
    }));

    const { data: clientBookRows } = await db
      .from("player_client_book")
      .select("id, client_id, coverage_role, client_segment, client_behavior_archetype, priority, mandate, review_cadence, notes, mandate_limit_usd, commission_rate, calls_completed, trades_completed, commission_earned_usd, last_contact_at, next_review_at")
      .eq("player_id", userId)
      .order("priority", { ascending: true });
    const clientIds = (clientBookRows || []).map((row) => row.client_id);
    // Resolve names from the player's actual firm namespace. Arnveld is one
    // firm, not the global client model; other firms have their own identity
    // tables and can carry different client populations and book sizes.
    const firmSlug = typeof careerRow?.firm_id === "string" && /^[a-z0-9_]+$/.test(careerRow.firm_id)
      ? careerRow.firm_id
      : null;
    const clientRows = clientIds.length && firmSlug
      ? (await db
          .from(`${firmSlug}_client_identity`)
          .select("*")
          .in("legacy_client_id", clientIds)).data
      : [];
    const clientNameColumn = firmSlug ? `${firmSlug}_client_human_name` : "client_human_name";
    const clientById = new Map((clientRows || []).map((row: any) => [row.legacy_client_id, row[clientNameColumn] || row.client_human_name || row.legacy_client_id]));
    const clientBook: PlayerClientMandate[] = (clientBookRows || []).map((row) => ({
      id: row.id,
      clientId: row.client_id,
      clientName: clientById.get(row.client_id) || row.client_id,
      coverageRole: row.coverage_role,
      clientSegment: row.client_segment,
      clientBehaviorArchetype: row.client_behavior_archetype,
      priority: Number(row.priority),
      mandate: row.mandate,
      reviewCadence: row.review_cadence,
      notes: row.notes,
      mandateLimitUsd: row.mandate_limit_usd == null ? null : Number(row.mandate_limit_usd),
      commissionRate: Number(row.commission_rate ?? 0),
      callsCompleted: Number(row.calls_completed ?? 0),
      tradesCompleted: Number(row.trades_completed ?? 0),
      commissionEarnedUsd: Number(row.commission_earned_usd ?? 0),
      lastContactAt: row.last_contact_at,
      nextReviewAt: row.next_review_at,
    }));

    const { data: clientPositionRows } = clientIds.length
      ? await db
          .from("player_client_positions")
          .select("id, client_id, instrument_type, instrument_id, quantity, grade, entry_price_usd, market_value_usd, target_weight_pct, rationale")
          .eq("player_id", userId)
          .in("client_id", clientIds)
          .order("client_id", { ascending: true })
      : { data: [] };
    const clientPositionInstrumentIds = (clientPositionRows || []).map((row) => row.instrument_id);
    const { data: clientPositionCatalogRows } = clientPositionInstrumentIds.length
      ? await db.from("ppcf_canonical_comics").select("ppcf_id, series_name, issue_number").in("ppcf_id", clientPositionInstrumentIds)
      : { data: [] };
    const clientPositionCatalogById = new Map((clientPositionCatalogRows || []).map((row) => [row.ppcf_id, row]));
    const clientPositions: PlayerClientPosition[] = (clientPositionRows || []).map((row) => ({
      id: row.id,
      instrumentType: row.instrument_type === "asset" ? "asset" : "equity",
      clientId: row.client_id,
      clientName: clientById.get(row.client_id) || row.client_id,
      instrumentId: row.instrument_id,
      series: clientPositionCatalogById.get(row.instrument_id)?.series_name || row.instrument_id,
      issueNumber: clientPositionCatalogById.get(row.instrument_id)?.issue_number || null,
      quantity: Number(row.quantity),
      grade: row.grade,
      entryPriceUsd: Number(row.entry_price_usd),
      marketValueUsd: Number(row.market_value_usd),
      targetWeightPct: Number(row.target_weight_pct),
      rationale: row.rationale,
    }));

    const { data: cashLedgerRow } = await db
      .from("player_cash_ledger")
      .select("balance_after_usd")
      .eq("player_id", userId)
      .order("occurred_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const cash = cashLedgerRow?.balance_after_usd == null
      ? (careerRow?.cash_usd == null ? null : Number(careerRow.cash_usd))
      : Number(cashLedgerRow.balance_after_usd);
    const pricedPositions = positions.filter((position) => position.totalMarketValue != null);
    const portfolioVal: number | null = pricedPositions.length === positions.length
      ? Number(pricedPositions.reduce((sum, position) => sum + (position.totalMarketValue || 0), 0).toFixed(2))
      : null;
    const totalPnl: number | null = positions.every((position) => position.unrealizedPnlUsd != null)
      ? Number(positions.reduce((sum, position) => sum + (position.unrealizedPnlUsd || 0), 0).toFixed(2))
      : null;

    return {
      firmId: careerRow?.firm_id ?? null,
      firmName,
      roleTitle: careerRow?.career_title ?? null,
      deskType: careerRow?.desk_type ?? null,
      careerLevel: careerRow?.career_level == null ? null : Number(careerRow.career_level),
      cashUsd: cash,
      portfolioMarketValueUsd: portfolioVal,
      totalAumUsd: cash == null && portfolioVal == null ? null : (cash ?? 0) + (portfolioVal ?? 0),
      totalPnlUsd: totalPnl,
      karma: careerRow?.karma == null ? null : Number(careerRow.karma),
      stressLevel: null,
      reputationScore: careerRow?.visible_reputation == null ? null : Number(careerRow.visible_reputation),
      positions,
      clientBook,
      trades,
      clientActivity,
      clientPositions,
    };
  } catch (err) {
    console.error("Error retrieving player firm context:", err);
    return EMPTY_CONTEXT;
  }
}
