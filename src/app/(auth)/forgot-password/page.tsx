"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestPasswordReset } from "@/lib/actions/auth.actions";
import { ComfyButton } from "@/components/ui/ComfyButton";
import { ComfyInput } from "@/components/ui/ComfyInput";

export default function ForgotPasswordPage() {
  const [state, action, isPending] = useActionState(
    async (_prev: { error?: string; success?: boolean } | null, formData: FormData) =>
      requestPasswordReset(formData),
    null,
  );

  if (state?.success) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-5 bg-gradient-to-br from-[#f5f3ff] to-[#ede8fe]">
        <div className="w-full max-w-sm text-center space-y-4">
          <p className="text-4xl">📬</p>
          <h1 className="text-xl font-semibold text-slate-700">Check your inbox</h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            If that username has an email on file, we've sent a reset link.
            It expires in 1 hour.
          </p>
          <Link href="/login" className="inline-block text-sm text-violet-500 underline hover:text-violet-700">
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-5 bg-gradient-to-br from-[#f5f3ff] to-[#ede8fe]">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <p className="text-4xl">🔑</p>
          <h1 className="text-2xl font-semibold text-slate-700">Forgot password?</h1>
          <p className="text-sm text-slate-400">Enter your username and we'll send a reset link.</p>
        </div>

        <form action={action} className="comfy-card p-6 space-y-4" noValidate>
          <ComfyInput
            label="Username"
            name="username"
            type="text"
            autoComplete="username"
            required
          />

          {state?.error && (
            <p role="alert" className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-2">
              {state.error}
            </p>
          )}

          <ComfyButton aura="neutral" fullWidth size="lg" loading={isPending} type="submit">
            Send reset link
          </ComfyButton>
        </form>

        <p className="text-center text-sm text-slate-400">
          Remembered it?{" "}
          <Link href="/login" className="underline text-violet-500 hover:text-violet-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
