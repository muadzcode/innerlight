"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { resetPassword } from "@/lib/actions/auth.actions";
import { ComfyButton } from "@/components/ui/ComfyButton";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Suspense } from "react";

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";

  const [state, action, isPending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      formData.set("token", token);
      return resetPassword(formData);
    },
    null,
  );

  if (!token) {
    return (
      <div className="text-center space-y-3">
        <p className="text-4xl">⚠️</p>
        <p className="text-slate-600">This reset link is invalid or missing.</p>
        <Link href="/forgot-password" className="text-sm text-violet-500 underline">
          Request a new one
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="text-center space-y-1">
        <p className="text-4xl">🔒</p>
        <h1 className="text-2xl font-semibold text-slate-700">Set new password</h1>
        <p className="text-sm text-slate-400">Choose something you'll remember.</p>
      </div>

      <form action={action} className="comfy-card p-6 space-y-4" noValidate>
        <PasswordInput
          label="New password"
          name="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          minLength={8}
          required
        />

        {state?.error && (
          <p role="alert" className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-2">
            {state.error}
          </p>
        )}

        <ComfyButton aura="neutral" fullWidth size="lg" loading={isPending} type="submit">
          Update password
        </ComfyButton>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center px-5 bg-gradient-to-br from-[#f5f3ff] to-[#ede8fe]">
      <Suspense>
        <ResetForm />
      </Suspense>
    </div>
  );
}
