import type { Metadata } from "next";

import {
  AuthField,
  AuthLink,
  AuthShell,
  AuthStatus,
  getSingleParam,
} from "@/components/auth/auth-pages";

export const metadata: Metadata = {
  title: "Forgot Password | SAHA",
};

type ForgotPasswordPageProps = {
  searchParams: Promise<{
    error?: string | string[];
    sent?: string | string[];
  }>;
};

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const params = await searchParams;
  const error = getSingleParam(params.error);
  const sent = getSingleParam(params.sent) === "1";

  return (
    <AuthShell
      title="Reset password"
      description="Enter your account email and we will send a secure link to set a new password."
      footer={
        <>
          Remembered it? <AuthLink href="/login">Sign in</AuthLink>
        </>
      }
    >
      <form
        action="/api/auth/forgot-password"
        method="post"
        className="grid gap-4"
      >
        <AuthField label="Email" name="email" type="email" autoComplete="email" />
        {error ? (
          <AuthStatus tone="error">{getForgotPasswordErrorMessage(error)}</AuthStatus>
        ) : null}
        {sent ? (
          <AuthStatus tone="success">
            If an account exists for that email, a reset link has been sent.
          </AuthStatus>
        ) : null}
        <button
          type="submit"
          className="h-12 rounded-full bg-zinc-950 px-5 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          Send reset link
        </button>
      </form>
    </AuthShell>
  );
}

function getForgotPasswordErrorMessage(error: string) {
  if (error === "setup") {
    return "Supabase environment variables are missing. Add .env.local and restart the dev server.";
  }

  if (error === "rate_limited") {
    return "Too many attempts. Wait a minute and try again.";
  }

  if (error === "session") {
    return "That reset link could not be opened. Request a new password reset link.";
  }

  return "Enter a valid email address and try again.";
}
