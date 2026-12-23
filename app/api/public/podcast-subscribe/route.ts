import { NextResponse } from "next/server";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    preferredEraFocus?: string;
  };
  const email = (body.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const admin = createAdminServerClient();
  const { error } = await admin.from("podcast_subscribers").upsert(
    {
      email,
      preferred_era_focus: (body.preferredEraFocus || "ALL_ERAS").trim(),
      active: true,
    },
    { onConflict: "email" }
  );

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
