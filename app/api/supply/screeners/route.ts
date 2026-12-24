import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/account/queries";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { attachEquityTickers } from "@/lib/supply/mv5-helpers";

type ScreenerTab = "arbitrage" | "mispricing" | "sleepers" | "bluechip";

const RPC_BY_TAB: Record<ScreenerTab, string> = {
  arbitrage: "screen_grading_arbitrage",
  mispricing: "screen_edition_mispricings",
  sleepers: "screen_condition_sleepers",
  bluechip: "screen_cross_era_index",
};

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }

    const tabParam = (req.nextUrl.searchParams.get("tab") || "arbitrage") as ScreenerTab;
    const rpcName = RPC_BY_TAB[tabParam];
    if (!rpcName) {
      return NextResponse.json({ error: "Invalid screener tab" }, { status: 400 });
    }

    const eraRaw = req.nextUrl.searchParams.get("era") || "";
    const eraParam = !eraRaw || eraRaw === "All Eras" ? null : eraRaw;
    const binRadar = req.nextUrl.searchParams.get("binRadar") === "true";

    const args: Record<string, unknown> = {
      p_era: eraParam,
      p_limit: 50,
    };
    if (tabParam === "arbitrage") {
      args.p_max_raw_price = binRadar ? 50 : null;
    } else if (tabParam === "sleepers") {
      args.p_max_98_yield_pct = 35;
    }

    const supabase = createAdminServerClient();
    const { data, error } = await supabase.rpc(rpcName, args);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ rows: await attachEquityTickers(data || []) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load screener" },
      { status: 500 }
    );
  }
}
