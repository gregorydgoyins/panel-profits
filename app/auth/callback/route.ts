import { createServerClient } from "@/lib/supabase/server";
import { getPlayerEntryPath } from "@/lib/account/queries";
import { getAuthOrigin } from "@/lib/auth/origin";
import { NextResponse } from "next/server";

function getPublicOrigin(request: Request) {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const host = forwardedHost || request.headers.get("host");

  if (host && /(^|\.)comicbookstockexchange\.com$/i.test(host.split(":")[0])) {
    return `${forwardedProto || "https"}://${host}`;
  }

  const requestUrl = new URL(request.url);
  const candidateOrigin = host
    ? `${forwardedProto || requestUrl.protocol.replace(/:$/, "")}://${host}`
    : requestUrl.origin;

  return getAuthOrigin(candidateOrigin);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const returnTo = requestUrl.searchParams.get("returnTo") || "";
  const publicOrigin = getPublicOrigin(request);

  if (code) {
    const supabase = await createServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("Auth callback error:", error);
      return NextResponse.redirect(new URL(`/sign-in?error=${encodeURIComponent(error.message)}`, publicOrigin));
    }
  }

  const entryPath = returnTo.startsWith("/") && !returnTo.startsWith("//")
    ? returnTo
    : await getPlayerEntryPath();
  return NextResponse.redirect(new URL(entryPath, publicOrigin));
}
