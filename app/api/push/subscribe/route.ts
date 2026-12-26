import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface PushSubscriptionPayload {
  endpoint?: string;
  keys?: {
    p256dh?: string;
    auth?: string;
  };
}

function isValidHttpsEndpoint(raw: unknown): raw is string {
  if (typeof raw !== "string" || raw.length < 12 || raw.length > 2048) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET() {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { count, error } = await supabase
    .from("push_subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "Failed to check push subscription status", detail: error.message },
      { status: 500 }
    );
  }

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || null;
  const activeCount = count ?? 0;

  return NextResponse.json({
    configured: Boolean(vapidPublicKey),
    vapidPublicKey,
    subscribed: activeCount > 0,
    count: activeCount,
  });
}

export async function POST(request: Request) {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: PushSubscriptionPayload;
  try {
    body = (await request.json()) as PushSubscriptionPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const endpoint = body?.endpoint;
  const p256dh = body?.keys?.p256dh;
  const auth = body?.keys?.auth;

  if (
    !isValidHttpsEndpoint(endpoint) ||
    typeof p256dh !== "string" ||
    p256dh.trim().length < 16 ||
    p256dh.length > 512 ||
    typeof auth !== "string" ||
    auth.trim().length < 8 ||
    auth.length > 256
  ) {
    return NextResponse.json(
      { error: "Valid HTTPS endpoint and push encryption keys (p256dh, auth) are required." },
      { status: 400 }
    );
  }

  const userAgent = request.headers.get("user-agent")?.slice(0, 300) ?? null;

  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint,
      p256dh: p256dh.trim(),
      auth: auth.trim(),
      user_agent: userAgent,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,endpoint" }
  );

  if (error) {
    return NextResponse.json(
      { error: "Failed to save push subscription", detail: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, subscribed: true });
}

export async function DELETE(request: Request) {
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let endpoint: string | null = null;
  try {
    const body = (await request.json()) as { endpoint?: string };
    if (typeof body?.endpoint === "string" && body.endpoint.trim()) {
      endpoint = body.endpoint.trim();
    }
  } catch {
    // Empty body clears all subscriptions for this user
  }

  let query = supabase.from("push_subscriptions").delete().eq("user_id", user.id);
  if (endpoint) {
    query = query.eq("endpoint", endpoint);
  }

  const { error } = await query;
  if (error) {
    return NextResponse.json(
      { error: "Failed to remove push subscription", detail: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, subscribed: false });
}
