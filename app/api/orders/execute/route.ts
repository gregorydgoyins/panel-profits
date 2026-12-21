import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type InstrumentType = "equity" | "asset";

type FillRecord = {
  order_id: string;
  player_id: string;
  instrument_type: InstrumentType;
  instrument_id: string;
  quantity: number;
  execution_price_usd: number;
  commission_rate: number;
  slippage_bps: number;
  liquidity_state: string;
  provenance: { source: string; observed_at?: string };
};

function asPositiveNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

export async function POST(request: Request) {
  try {
    const sessionClient = await createServerClient();
    const { data: { user } } = await sessionClient.auth.getUser();
    if (!user) return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });

    const body = await request.json();
    const instrumentType: InstrumentType = body.instrumentType === "asset" ? "asset" : "equity";
    const instrumentId = String(body.ppcfId || body.assetId || body.instrumentId || "").trim();
    const side = String(body.action || body.side || "buy").toUpperCase() === "SELL" ? "SELL" : "BUY";
    const orderType = String(body.orderType || "market").toUpperCase() === "LIMIT" ? "LIMIT" : "MARKET";
    const quantity = asPositiveNumber(body.quantity);
    const limitPrice = body.priceUsd == null ? null : asPositiveNumber(body.priceUsd);
    const grade = String(body.grade || "Unpriced").trim() || "Unpriced";
    const assetFamily = String(body.assetFamily || "").trim();
    if (!instrumentId || !quantity) return NextResponse.json({ success: false, error: "instrumentId and a positive quantity are required" }, { status: 400 });
    if (orderType === "LIMIT" && !limitPrice) return NextResponse.json({ success: false, error: "A positive limit price is required for limit orders" }, { status: 400 });
    if (instrumentType === "asset" && !assetFamily) return NextResponse.json({ success: false, error: "assetFamily is required for non-equity orders" }, { status: 400 });

    const db = createAdminServerClient();
    const { data: career } = await db.from("player_careers").select("commission_rate, cash_usd, portfolio_book_label").eq("player_id", user.id).maybeSingle();
    const commissionRate = Number(career?.commission_rate ?? 0.015);

    if (side === "SELL") {
      const positionTable = instrumentType === "equity" ? "player_equity_positions" : "player_asset_positions";
      let positionQuery = db.from(positionTable).select("quantity").eq("player_id", user.id);
      positionQuery = instrumentType === "equity"
        ? positionQuery.eq("instrument_id", instrumentId).eq("grade", grade)
        : positionQuery.eq("asset_id", instrumentId).eq("asset_family", assetFamily);
      const { data: sellLots } = await positionQuery;
      const available = (sellLots || []).reduce((sum, lot) => sum + Number(lot.quantity || 0), 0);
      if (available < quantity) return NextResponse.json({ success: false, error: "Insufficient owned quantity for this sale" }, { status: 409 });
    }
    const { data: order, error: orderError } = await db.from("player_orders").insert({
      player_id: user.id,
      client_id: body.clientId || null,
      instrument_type: instrumentType,
      instrument_id: instrumentId,
      side,
      order_type: orderType,
      quantity,
      limit_price_usd: limitPrice,
      venue: "CBSE_ORDER_BOOK",
      provenance: { source_context: body.sourceContext || "TRADING_DESK", requested_at: new Date().toISOString() },
    }).select("id").single();
    if (orderError || !order) throw orderError || new Error("Could not create order");

    const { data: rawLevels } = await db.from("cbse_order_book_levels")
      .select("id, price_usd, remaining_quantity, liquidity_state, source, observed_at")
      .eq("instrument_type", instrumentType)
      .eq("instrument_id", instrumentId)
      .eq("side", side === "BUY" ? "ASK" : "BID")
      .order("price_usd", { ascending: side === "BUY" })
      .order("observed_at", { ascending: false });
    const levels = (rawLevels || []).filter((level) => {
      const price = Number(level.price_usd);
      return Number(level.remaining_quantity) > 0 && (limitPrice == null || (side === "BUY" ? price <= limitPrice : price >= limitPrice));
    });
    if (levels.length === 0) {
      await db.from("player_orders").update({ status: "REJECTED", provenance: { reason: "NO_MEASURED_LIQUIDITY" } }).eq("id", order.id);
      return NextResponse.json({ success: false, orderId: order.id, status: "REJECTED", error: "No measured order-book liquidity is available for this instrument." }, { status: 409 });
    }

    let remaining = quantity;
    let filled = 0;
    let notional = 0;
    let commission = 0;
    const bestPrice = Number(levels[0].price_usd);
    const fills: FillRecord[] = [];
    for (const level of levels) {
      if (remaining <= 0) break;
      const fillQuantity = Math.min(remaining, Number(level.remaining_quantity));
      const executionPrice = Number(level.price_usd);
      const slippageBps = side === "BUY" ? ((executionPrice / bestPrice) - 1) * 10000 : ((bestPrice / executionPrice) - 1) * 10000;
      fills.push({ order_id: order.id, player_id: user.id, instrument_type: instrumentType, instrument_id: instrumentId, quantity: fillQuantity, execution_price_usd: executionPrice, commission_rate: commissionRate, slippage_bps: Math.max(0, Number(slippageBps.toFixed(4))), liquidity_state: level.liquidity_state, provenance: { source: level.source, observed_at: level.observed_at } });
      await db.from("cbse_order_book_levels").update({ remaining_quantity: Number(level.remaining_quantity) - fillQuantity }).eq("id", level.id);
      remaining -= fillQuantity;
      filled += fillQuantity;
      notional += fillQuantity * executionPrice;
      commission += fillQuantity * executionPrice * commissionRate;
    }

    const status = filled === quantity ? "FILLED" : filled > 0 ? "PARTIALLY_FILLED" : "REJECTED";
    if (fills.length) {
      const { error: fillsError } = await db.from("player_order_fills").insert(fills);
      if (fillsError) throw fillsError;
    }

    let cashBalance = Number(career?.cash_usd ?? 0);
    const { data: latestCash } = await db.from("player_cash_ledger").select("balance_after_usd").eq("player_id", user.id).order("occurred_at", { ascending: false }).limit(1).maybeSingle();
    if (latestCash?.balance_after_usd != null) cashBalance = Number(latestCash.balance_after_usd);

    for (const [fillIndex, fill] of fills.entries()) {
      const fillNotional = fill.quantity * fill.execution_price_usd;
      const fillCommission = fillNotional * commissionRate;
      cashBalance += side === "BUY" ? -(fillNotional + fillCommission) : fillNotional - fillCommission;
      const provenance = { ...fill.provenance, order_id: order.id, fill_index: fillIndex };
      const { error: cashError } = await db.from("player_cash_ledger").insert({
        player_id: user.id,
        event_key: `${order.id}:cash:${fillIndex}`,
        event_type: "TRADE_SETTLEMENT",
        amount_usd: side === "BUY" ? -(fillNotional + fillCommission) : fillNotional - fillCommission,
        balance_after_usd: cashBalance,
        book_label: career?.portfolio_book_label || "ALPHA_SIMULATED_BOOK",
        source: "player_order_fills",
      });
      if (cashError) throw cashError;

      if (side === "BUY") {
        const positionPayload = instrumentType === "equity"
          ? { player_id: user.id, instrument_id: instrumentId, grade, quantity: fill.quantity, entry_price_usd: fill.execution_price_usd, entry_fee_usd: fillCommission, price_source: null, provenance, lot_key: `${order.id}:${fillIndex}` }
          : { player_id: user.id, asset_id: instrumentId, asset_family: assetFamily, quantity: fill.quantity, entry_price_usd: fill.execution_price_usd, entry_fee_usd: fillCommission, provenance, lot_key: `${order.id}:${fillIndex}` };
        const { error: positionError } = await db.from(instrumentType === "equity" ? "player_equity_positions" : "player_asset_positions").insert(positionPayload as never);
        if (positionError) throw positionError;
      } else {
        const positionTable = instrumentType === "equity" ? "player_equity_positions" : "player_asset_positions";
        let lotsQuery = db.from(positionTable).select("id, quantity").eq("player_id", user.id).order("created_at", { ascending: true });
        lotsQuery = instrumentType === "equity"
          ? lotsQuery.eq("instrument_id", instrumentId).eq("grade", grade)
          : lotsQuery.eq("asset_id", instrumentId).eq("asset_family", assetFamily);
        const { data: lots } = await lotsQuery;
        let toReduce = fill.quantity;
        for (const lot of lots || []) {
          if (toReduce <= 0) break;
          const lotQuantity = Number(lot.quantity);
          const nextQuantity = lotQuantity - Math.min(lotQuantity, toReduce);
          if (nextQuantity > 0) await db.from(positionTable).update({ quantity: nextQuantity, updated_at: new Date().toISOString() }).eq("id", lot.id);
          else await db.from(positionTable).delete().eq("id", lot.id);
          toReduce -= Math.min(lotQuantity, toReduce);
        }
      }

      const { error: tradeError } = await db.from("player_trade_ledger").insert({ player_id: user.id, client_id: body.clientId || null, instrument_type: instrumentType, instrument_id: instrumentId, order_id: order.id, side, quantity: fill.quantity, execution_price_usd: fill.execution_price_usd, commission_rate: commissionRate, venue: "CBSE_ORDER_BOOK", notes: `Measured ${fill.liquidity_state} fill from ${fill.provenance.source || "order book"}.`, provenance });
      if (tradeError) throw tradeError;
    }
    if (fills.length) {
      const { error: careerError } = await db.from("player_careers").update({ cash_usd: cashBalance }).eq("player_id", user.id);
      if (careerError) throw careerError;
    }
    const { error: orderUpdateError } = await db.from("player_orders").update({ status, filled_quantity: filled, average_fill_price_usd: filled ? notional / filled : null, total_commission_usd: commission, total_slippage_usd: fills.reduce((sum, fill) => sum + fill.quantity * fill.execution_price_usd * fill.slippage_bps / 10000, 0) }).eq("id", order.id);
    if (orderUpdateError) throw orderUpdateError;
    revalidatePath("/collection");
    revalidatePath("/game");
    return NextResponse.json({ success: status !== "REJECTED", orderId: order.id, status, filledQuantity: filled, remainingQuantity: remaining, averageFillPriceUsd: filled ? notional / filled : null, commissionUsd: commission });
  } catch (error) {
    console.error("Order execution failed", error);
    return NextResponse.json({ success: false, error: "Order execution failed" }, { status: 500 });
  }
}
