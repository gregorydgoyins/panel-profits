"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminServerClient } from "@/lib/supabase/admin";

export async function toggleBetaInviteStatus(formData: FormData) {
  await requireAdmin("/admin/beta-feedback");

  const id = String(formData.get("id") || "").trim();
  const currentStatus = String(formData.get("currentStatus") || "PENDING").toUpperCase();
  if (!id) return;

  const nextStatus = currentStatus === "APPROVED" ? "PENDING" : "APPROVED";

  const supabase = createAdminServerClient();
  const { error } = await supabase
    .from("beta_testers_feedback")
    .update({ invite_status: nextStatus })
    .eq("id", id);

  if (error) {
    console.error("Failed to toggle invite_status:", error);
  }

  revalidatePath("/admin/beta-feedback");
}
