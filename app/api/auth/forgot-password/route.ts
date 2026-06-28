import { NextResponse } from "next/server";

import {
  checkRateLimit,
  rateLimitedRedirect,
  rateLimitRules,
} from "@/lib/security/rate-limit";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { createSupabaseAuthServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const email = getText(formData, "email");
  const rateLimit = checkRateLimit({
    request,
    rule: rateLimitRules.passwordReset,
    subject: email || "missing-email",
  });

  if (!rateLimit.allowed) {
    return rateLimitedRedirect({
      request,
      path: "/forgot-password",
      result: rateLimit,
    });
  }

  if (!getSupabasePublicEnv()) {
    return NextResponse.redirect(
      new URL("/forgot-password?error=setup", request.url),
      { status: 303 },
    );
  }

  if (!email) {
    return NextResponse.redirect(
      new URL("/forgot-password?error=invalid", request.url),
      { status: 303 },
    );
  }

  const supabase = await createSupabaseAuthServerClient();
  const redirectTo = new URL("/auth/callback", request.url);
  redirectTo.searchParams.set("next", "/reset-password");

  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: redirectTo.toString(),
  });

  return NextResponse.redirect(new URL("/forgot-password?sent=1", request.url), {
    status: 303,
  });
}

function getText(formData: FormData, name: string) {
  const value = formData.get(name);

  return typeof value === "string" ? value.trim() : "";
}
