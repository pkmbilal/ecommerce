import type { Metadata } from "next";

import {
  AuthField,
  AuthLink,
  AuthShell,
  AuthStatus,
  getSingleParam,
} from "@/components/auth/auth-pages";

export const metadata: Metadata = {
  title: "Set New Password | SAHA",
};

type ResetPasswordPageProps = {
  searchParams: Promise<{
    error?: string | string[];
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const params = await searchParams;
  const error = getSingleParam(params.error);

  return (
    <AuthShell
      title="Set new password"
      description="Choose a new password for your SAHA account. Use the reset link from your email before it expires."
      footer={
        <>
          Need another link?{" "}
          <AuthLink href="/forgot-password">Request reset</AuthLink>
        </>
      }
    >
      <form action="/api/auth/reset-password" method="post" className="grid gap-4">
        <AuthField
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
        />
        <AuthField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          minLength={6}
        />
        {error ? (
          <AuthStatus tone="error">{getResetPasswordErrorMessage(error)}</AuthStatus>
        ) : null}
        <button
          type="submit"
          className="h-12 rounded-full bg-zinc-950 px-5 text-sm font-bold text-white transition hover:bg-emerald-800"
        >
          Save new password
        </button>
      </form>
    </AuthShell>
  );
}

function getResetPasswordErrorMessage(error: string) {
  if (error === "mismatch") {
    return "Passwords do not match.";
  }

  if (error === "weak") {
    return "Password must be at least 6 characters.";
  }

  if (error === "session") {
    return "Your reset session expired. Request a new reset link.";
  }

  if (error === "setup") {
    return "Supabase environment variables are missing. Add .env.local and restart the dev server.";
  }

  if (error === "rate_limited") {
    return "Too many attempts. Wait a minute and try again.";
  }

  return "Unable to update your password. Request a new reset link and try again.";
}
