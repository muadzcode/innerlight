"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn } from "@/lib/actions/auth.actions";
import { ComfyButton } from "@/components/ui/ComfyButton";
import { ComfyInput } from "@/components/ui/ComfyInput";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Suspense } from "react";

function LoginForm() {
  const [username, setUsername] = useState("");
  const params = useSearchParams();
  const justReset = params.get("reset") === "1";
  const justDeleted = params.get("deleted") === "1";
  const [state, action, isPending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => signIn(formData),
    null
  );

  return (
    <div className="min-h-dvh flex items-center justify-center px-5 bg-gradient-to-br from-[#f5f3ff] to-[#ede8fe]">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <p className="text-4xl">🌿</p>
          <h1 className="text-2xl font-semibold text-slate-700">Welcome back</h1>
          <p className="text-sm text-slate-400">Your Aura is waiting for you.</p>
        </div>

        {justReset && (
          <p className="text-sm text-green-600 bg-green-50 rounded-xl px-4 py-2 text-center">
            Password updated. Sign in with your new password.
          </p>
        )}

        {justDeleted && (
          <p className="text-sm text-slate-500 bg-slate-100 rounded-xl px-4 py-2 text-center">
            Your account has been deleted. Take care of yourself.
          </p>
        )}

        <form action={action} className="comfy-card p-6 space-y-4" noValidate>
          <ComfyInput
            label="Username"
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <PasswordInput
            label="Password"
            name="password"
            autoComplete="current-password"
            required
          />

          {state?.error && (
            <p role="alert" className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-2">
              {state.error}
            </p>
          )}

          <ComfyButton aura="neutral" fullWidth size="lg" loading={isPending} type="submit">
            Sign in
          </ComfyButton>
        </form>

        <div className="space-y-2 text-center text-sm text-slate-400">
          <p>
            <Link href="/forgot-password" className="underline text-violet-400 hover:text-violet-600">
              Forgot your password?
            </Link>
          </p>
          <p>
            New here?{" "}
            <Link href="/signup" className="underline text-violet-500 hover:text-violet-700">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
