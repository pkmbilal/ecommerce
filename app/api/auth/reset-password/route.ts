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
  const password = getText(formData, "password");
  const confirmPassword = getText(formData, "confirmPassword");
  const rateLimit = checkRateLimit({
    request,
    rule: rateLimitRules.passwordReset,
    subject: "update-password",
  });

  if (!rateLimit.allowed) {
    return rateLimitedRedirect({
      request,
      path: "/reset-password",
      result: rateLimit,
    });
  }

  if (password.length < 6) {
    return NextResponse.redirect(
      new URL("/reset-password?error=weak", request.url),
      { status: 303 },
    );
  }

  if (password !== confirmPassword) {
    return NextResponse.redirect(
      new URL("/reset-password?error=mismatch", request.url),
      { status: 303 },
    );
  }

  if (!getSupabasePublicEnv()) {
    return NextResponse.redirect(
      new URL("/reset-password?error=setup", request.url),
      { status: 303 },
    );
  }

  const supabase = await createSupabaseAuthServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(
      new URL("/forgot-password?error=session", request.url),
      { status: 303 },
    );
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return NextResponse.redirect(
      new URL("/reset-password?error=update", request.url),
      { status: 303 },
    );
  }

  await supabase.auth.signOut();

  return NextResponse.redirect(new URL("/login?passwordUpdated=1", request.url), {
    status: 303,
  });
}

function getText(formData: FormData, name: string) {
  const value = formData.get(name);

  return typeof value === "string" ? value.trim() : "";
}
