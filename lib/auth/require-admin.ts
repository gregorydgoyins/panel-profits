import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/account/queries";
import { isAdminEmail } from "./admin";

export async function requireAdmin(returnTo = "/admin") {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/sign-in?next=${encodeURIComponent(returnTo)}`);
  }

  if (!isAdminEmail(user.email)) {
    redirect(`/sign-in?error=${encodeURIComponent("Admin access is not enabled for this account.")}`);
  }

  return user;
}
