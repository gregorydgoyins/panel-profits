import { NextResponse } from "next/server";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    mode?: "BETA_ACCESS" | "FEEDBACK";
    email?: string;
    collectorProfile?: string;
    experienceLevel?: string;
    feedbackCategory?: string;
    feedbackMessage?: string;
    pageTested?: string;
  };

  const mode = body.mode === "FEEDBACK" ? "FEEDBACK" : "BETA_ACCESS";
  const email = (body.email || "").trim().toLowerCase();

  if (mode === "BETA_ACCESS" && (!email || !email.includes("@"))) {
    return NextResponse.json(
      { ok: false, error: "Valid email address is required for Beta access." },
      { status: 400 }
    );
  }
  if (mode === "FEEDBACK" && !(body.feedbackMessage || "").trim()) {
    return NextResponse.json(
      { ok: false, error: "Please enter your feedback or bug description." },
      { status: 400 }
    );
  }

  const admin = createAdminServerClient();
  const { error } = await admin.from("beta_testers_feedback").insert({
    email: email || null,
    collector_profile: body.collectorProfile || null,
    experience_level: body.experienceLevel || null,
    feedback_category: body.feedbackCategory || (mode === "BETA_ACCESS" ? "BETA_SIGNUP" : "GENERAL"),
    feedback_message: (body.feedbackMessage || "").trim() || null,
    page_tested: body.pageTested || null,
    invite_status: mode === "BETA_ACCESS" ? "TOUR_UNLOCKED" : "FEEDBACK_LOGGED",
  });

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, mode });
}
