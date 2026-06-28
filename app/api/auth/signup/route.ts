import { NextResponse } from "next/server";

import { getSafeInternalPath } from "@/lib/auth/redirects";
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
  const password = getText(formData, "password");
  const fullName = getText(formData, "fullName");
  const next = getSafeInternalPath(getText(formData, "next"));
  const rateLimit = checkRateLimit({
    request,
    rule: rateLimitRules.signup,
    subject: email || "missing-email",
  });

  if (!rateLimit.allowed) {
    return rateLimitedRedirect({
      request,
      path: getAuthRedirectPath("/signup", next),
      result: rateLimit,
    });
  }

  if (!getSupabasePublicEnv()) {
    return redirectWithError(
      request,
      getAuthRedirectPath("/signup", next),
      "setup",
    );
  }

  if (!email || password.length < 6 || fullName.length < 2) {
    return redirectWithError(
      request,
      getAuthRedirectPath("/signup", next),
      "signup",
    );
  }

  const supabase = await createSupabaseAuthServerClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    return redirectWithError(
      request,
      getAuthRedirectPath("/signup", next),
      "signup",
    );
  }

  const url = new URL("/login", request.url);
  url.searchParams.set("registered", "1");

  if (next) {
    url.searchParams.set("next", next);
  }

  return NextResponse.redirect(url, { status: 303 });
}

function getText(formData: FormData, name: string) {
  const value = formData.get(name);

  return typeof value === "string" ? value.trim() : "";
}

function getAuthRedirectPath(path: string, next: string | undefined) {
  if (!next) {
    return path;
  }

  const params = new URLSearchParams({ next });

  return `${path}?${params.toString()}`;
}

function redirectWithError(request: Request, path: string, error: string) {
  const url = new URL(path, request.url);
  url.searchParams.set("error", error);

  return NextResponse.redirect(url, { status: 303 });
}
