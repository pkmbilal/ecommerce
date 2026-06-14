import type { Metadata } from "next";

import {
  AuthField,
  AuthSecondaryButton,
  AuthShell,
  AuthStatus,
  getAuthPath,
  getSingleParam,
} from "@/components/auth/auth-pages";
import { getSafeInternalPath } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Create Account | SAHA",
};

type SignupPageProps = {
  searchParams: Promise<{
    error?: string | string[];
    next?: string | string[];
  }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const error = getSingleParam(params.error);
  const next = getSafeInternalPath(getSingleParam(params.next));

  return (
    <AuthShell
      title="Create account"
      description="Set up a customer account before checkout and keep your COD order history in one place."
      footer={
        <div>
          <p>Already have an account?</p>
          <AuthSecondaryButton href={getAuthPath("/login", next)}>
            Sign in
          </AuthSecondaryButton>
        </div>
      }
    >
      <form action="/api/auth/signup" method="post" className="grid gap-4">
        <input type="hidden" name="next" value={next ?? ""} />
        <AuthField label="Full name" name="fullName" autoComplete="name" />
        <AuthField label="Email" name="email" type="email" autoComplete="email" />
        <AuthField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
        />
        {error ? (
          <AuthStatus tone="error">{getSignupErrorMessage(error)}</AuthStatus>
        ) : null}
        <button
          type="submit"
          className="h-12 rounded-full bg-zinc-950 px-5 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          Create customer account
        </button>
        <div className="text-center text-sm font-semibold text-zinc-600 md:hidden">
          <p>Already have an account?</p>
          <AuthSecondaryButton href={getAuthPath("/login", next)}>
            Sign in
          </AuthSecondaryButton>
        </div>
      </form>
    </AuthShell>
  );
}

function getSignupErrorMessage(error: string) {
  if (error === "setup") {
    return "Supabase environment variables are missing. Add .env.local and restart the dev server.";
  }

  if (error === "rate_limited") {
    return "Too many attempts. Wait a minute and try again.";
  }

  return "Unable to create that account. Check your details and try again.";
}
