import { isCronAuthorized } from "@/lib/cron-auth";
import { NextRequest, NextResponse } from "next/server";
import { syncGoCollectCpi } from "@/lib/gocollect/cpi-sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Weekly, triggered by an external scheduler with a Bearer secret. GoCollect updates Mondays; this runs Tuesday so the new values are published.
export async function GET(req: NextRequest) {
  if (!isCronAuthorized(req.headers)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await syncGoCollectCpi();
    return NextResponse.json(result, { status: result.ok ? 200 : 207 });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
