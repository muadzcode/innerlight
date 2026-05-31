"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { signUp } from "@/lib/actions/auth.actions";
import { ComfyButton } from "@/components/ui/ComfyButton";
import { ComfyInput } from "@/components/ui/ComfyInput";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function SignUpPage() {
  const [username, setUsername] = useState("");
  const [realName, setRealName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [confirmError, setConfirmError] = useState("");

  const [state, action, isPending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) => {
      // Client-side confirm check before hitting the server
      if (formData.get("password") !== formData.get("confirm_password")) {
        return { error: "Passwords do not match." };
      }
      return signUp(formData);
    },
    null,
  );

  return (
    <div className="min-h-dvh flex items-center justify-center px-5 bg-gradient-to-br from-[#f5f3ff] to-[#ede8fe]">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <p className="text-4xl">🌱</p>
          <h1 className="text-2xl font-semibold text-slate-700">Get started</h1>
          <p className="text-sm text-slate-400">A gentle space, just for you.</p>
        </div>

        <form action={action} className="comfy-card p-6 space-y-4" noValidate>
          <ComfyInput
            label="Username"
            name="username"
            type="text"
            autoComplete="username"
            hint="3–30 characters. Letters, numbers, underscores only."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <ComfyInput
            label="Your name"
            name="real_name"
            type="text"
            autoComplete="given-name"
            hint="What Aura will call you."
            value={realName}
            onChange={(e) => setRealName(e.target.value)}
            required
          />
          <ComfyInput
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            hint="Used only for password recovery."
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <PasswordInput
            label="Password"
            name="password"
            autoComplete="new-password"
            hint="At least 8 characters."
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (confirm && e.target.value !== confirm) {
                setConfirmError("Passwords do not match.");
              } else {
                setConfirmError("");
              }
            }}
            required
          />
          <div className="flex flex-col gap-1.5">
            <PasswordInput
              label="Confirm password"
              name="confirm_password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value);
                if (password && e.target.value !== password) {
                  setConfirmError("Passwords do not match.");
                } else {
                  setConfirmError("");
                }
              }}
              required
            />
            {confirmError && (
              <p className="text-xs text-amber-600">{confirmError}</p>
            )}
          </div>

          {state?.error && (
            <p role="alert" className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-2">
              {state.error}
            </p>
          )}

          <ComfyButton
            aura="neutral"
            fullWidth
            size="lg"
            loading={isPending}
            type="submit"
            disabled={!!confirmError}
          >
            Create my account
          </ComfyButton>
        </form>

        <p className="text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="underline text-violet-500 hover:text-violet-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
