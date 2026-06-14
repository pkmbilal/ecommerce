import type { Metadata } from "next";

import {
  AuthField,
  AuthLink,
  AuthSecondaryButton,
  AuthShell,
  AuthStatus,
  getAuthPath,
  getSingleParam,
} from "@/components/auth/auth-pages";
import { getSafeInternalPath } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Sign In | SAHA",
};

type LoginPageProps = {
  searchParams: Promise<{
    error?: string | string[];
    next?: string | string[];
    passwordUpdated?: string | string[];
    registered?: string | string[];
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const error = getSingleParam(params.error);
  const next = getSafeInternalPath(getSingleParam(params.next));
  const registered = getSingleParam(params.registered) === "1";
  const passwordUpdated = getSingleParam(params.passwordUpdated) === "1";

  return (
    <AuthShell
      title="Sign in"
      description="Access your account, checkout faster with COD, and track your orders."
      footer={
        <div>
          <p>New to SAHA?</p>
          <AuthSecondaryButton href={getAuthPath("/signup", next)}>
            Sign up
          </AuthSecondaryButton>
        </div>
      }
    >
      <form action="/api/auth/login" method="post" className="grid gap-4">
        <input type="hidden" name="next" value={next ?? ""} />
        <AuthField label="Email" name="email" type="email" autoComplete="email" />
        <AuthField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
        />
        <div className="-mt-1 text-right text-sm font-semibold text-zinc-600">
          Forgot password? <AuthLink href="/forgot-password">Reset password</AuthLink>
        </div>
        {error ? (
          <AuthStatus tone="error">{getLoginErrorMessage(error)}</AuthStatus>
        ) : null}
        {registered ? (
          <AuthStatus tone="success">
            Account created. Sign in to continue.
          </AuthStatus>
        ) : null}
        {passwordUpdated ? (
          <AuthStatus tone="success">
            Password updated. Sign in with your new password.
          </AuthStatus>
        ) : null}
        <button
          type="submit"
          className="h-12 rounded-full bg-zinc-950 px-5 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          Sign in
        </button>
        <div className="text-center text-sm font-semibold text-zinc-600 md:hidden">
          <p>New to SAHA?</p>
          <AuthSecondaryButton href={getAuthPath("/signup", next)}>
            Sign up
          </AuthSecondaryButton>
        </div>
      </form>
    </AuthShell>
  );
}

function getLoginErrorMessage(error: string) {
  if (error === "setup") {
    return "Supabase environment variables are missing. Add .env.local and restart the dev server.";
  }

  if (error === "rate_limited") {
    return "Too many attempts. Wait a minute and try again.";
  }

  return "Invalid email or password.";
}
