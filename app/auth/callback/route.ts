import { NextResponse } from "next/server";

import { getSafeInternalPath } from "@/lib/auth/redirects";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { createSupabaseAuthServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = getSafeInternalPath(requestUrl.searchParams.get("next"));
  const redirectPath = next ?? "/reset-password";

  if (!getSupabasePublicEnv()) {
    return NextResponse.redirect(
      new URL("/forgot-password?error=setup", request.url),
      { status: 303 },
    );
  }

  if (code) {
    const supabase = await createSupabaseAuthServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(new URL(redirectPath, request.url), {
        status: 303,
      });
    }
  }

  return NextResponse.redirect(
    new URL("/forgot-password?error=session", request.url),
    { status: 303 },
  );
}
