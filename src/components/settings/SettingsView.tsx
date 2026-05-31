"use client";

import { useActionState, useState, useTransition } from "react";
import { updateProfile } from "@/lib/actions/settings.actions";
import { deleteAccount } from "@/lib/actions/auth.actions";
import type { Profile } from "@/lib/actions/settings.actions";

const AVATAR_OPTIONS = [
  "🌿", "✨", "🌸", "🌊", "🔮", "🌙", "☀️", "🍃",
  "🌻", "🦋", "🕊️", "🌈", "🫧", "🪷", "🌺", "💫",
];

interface Props {
  profile: Profile;
  realName: string;
  username: string;
}

export function SettingsView({ profile, realName, username }: Props) {
  const [selectedEmoji, setSelectedEmoji] = useState(profile.avatar_emoji);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isPendingDelete, startDeleteTransition] = useTransition();
  const [state, action, isPending] = useActionState(
    async (_prev: { error?: string; success?: boolean } | null, formData: FormData) => {
      formData.set("avatar_emoji", selectedEmoji);
      const result = await updateProfile(formData);
      if (!result.error) return { success: true as const };
      return { error: result.error, success: false as const };
    },
    null,
  );

  return (
    <div
      className="min-h-dvh px-5 pt-12 pb-32"
      style={{ background: "linear-gradient(135deg, #f5f3ff 0%, #ede8fe 100%)" }}
    >
      {/* Header */}
      <div className="mb-8">
        <a href="/dashboard" className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
          ← Back
        </a>
        <h1 className="text-2xl font-bold text-slate-700 mt-3">Settings</h1>
      </div>

      {/* Account info */}
      <div
        className="rounded-comfy px-5 py-4 mb-6 space-y-1"
        style={{ background: "rgba(255,255,255,0.6)", border: "1.5px solid rgba(203,213,225,0.4)" }}
      >
        <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold">Account</p>
        <p className="text-sm text-slate-600">
          <span className="text-slate-400">Username: </span>{username}
        </p>
        <p className="text-sm text-slate-600">
          <span className="text-slate-400">Name: </span>{realName}
        </p>
      </div>

      {/* Profile form */}
      <form action={action} className="space-y-6">
        {/* Display name */}
        <div
          className="rounded-comfy px-5 py-4 space-y-3"
          style={{ background: "rgba(255,255,255,0.65)", border: "1.5px solid rgba(203,213,225,0.4)" }}
        >
          <div>
            <label
              htmlFor="display_name"
              className="text-xs font-semibold text-slate-500 uppercase tracking-wide"
            >
              Display name
            </label>
            <p className="text-xs text-slate-400 mt-0.5">
              What Aura calls you. Blank = uses your real name.
            </p>
          </div>
          <input
            id="display_name"
            name="display_name"
            type="text"
            defaultValue={profile.display_name ?? ""}
            maxLength={50}
            placeholder={realName}
            className="w-full rounded-xl px-4 py-2.5 text-sm text-slate-700 bg-white/70 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-300 placeholder:text-slate-400"
          />
        </div>

        {/* Avatar emoji */}
        <div
          className="rounded-comfy px-5 py-4 space-y-3"
          style={{ background: "rgba(255,255,255,0.65)", border: "1.5px solid rgba(203,213,225,0.4)" }}
        >
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Avatar</p>
            <p className="text-xs text-slate-400 mt-0.5">Shown next to your name on the dashboard.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {AVATAR_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setSelectedEmoji(emoji)}
                className="text-2xl w-11 h-11 rounded-xl flex items-center justify-center transition-all"
                style={{
                  background: selectedEmoji === emoji ? "#ede9fe" : "rgba(255,255,255,0.7)",
                  border: selectedEmoji === emoji
                    ? "2px solid #7c3aed"
                    : "1.5px solid rgba(203,213,225,0.5)",
                  transform: selectedEmoji === emoji ? "scale(1.1)" : "scale(1)",
                }}
                aria-label={`Select ${emoji}`}
                aria-pressed={selectedEmoji === emoji}
              >
                {emoji}
              </button>
            ))}
          </div>
          <p className="text-sm text-slate-500">
            Selected: <span className="text-xl">{selectedEmoji}</span>
          </p>
        </div>

        {/* Feedback */}
        {state?.error && (
          <p role="alert" className="text-sm text-amber-600 bg-amber-50 rounded-xl px-4 py-2">
            {state.error}
          </p>
        )}
        {state?.success && (
          <p role="status" className="text-sm text-green-600 bg-green-50 rounded-xl px-4 py-2">
            Saved.
          </p>
        )}

        {/* Save button */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3 rounded-comfy text-sm font-semibold transition-opacity disabled:opacity-50"
          style={{ background: "#7c3aed", color: "#fff" }}
        >
          {isPending ? "Saving…" : "Save changes"}
        </button>
      </form>

      {/* Danger zone */}
      <div className="mt-10">
        <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-3">Danger zone</p>
        <div
          className="rounded-comfy px-5 py-4"
          style={{ background: "rgba(255,255,255,0.6)", border: "1.5px solid rgba(239,68,68,0.2)" }}
        >
          <p className="text-sm text-slate-600 mb-1">Delete account</p>
          <p className="text-xs text-slate-400 mb-4">
            Permanently deletes your account and all your data — check-ins, vents, goals, dialogues. This cannot be undone.
          </p>
          <button
            type="button"
            onClick={() => { setShowDeleteModal(true); setDeleteError(null); setDeletePassword(""); }}
            className="text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            style={{ color: "#dc2626", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)" }}
          >
            Delete my account
          </button>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-5"
          style={{ background: "rgba(15,23,42,0.45)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="w-full max-w-sm rounded-comfy px-6 py-6 space-y-4"
            style={{ background: "#fff", border: "1.5px solid rgba(239,68,68,0.2)" }}
          >
            <h2 className="text-base font-bold text-slate-700">Delete your account?</h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              This will permanently erase everything — your check-ins, vents, goals, dialogues, and profile. There is no going back.
            </p>
            <div>
              <label htmlFor="delete-password" className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Confirm with your password
              </label>
              <input
                id="delete-password"
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Your password"
                className="mt-1.5 w-full rounded-xl px-4 py-2.5 text-sm text-slate-700 bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-red-300"
                autoComplete="current-password"
              />
            </div>
            {deleteError && (
              <p role="alert" className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">
                {deleteError}
              </p>
            )}
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={isPendingDelete}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPendingDelete || !deletePassword}
                onClick={() => {
                  setDeleteError(null);
                  startDeleteTransition(async () => {
                    const fd = new FormData();
                    fd.set("password", deletePassword);
                    const result = await deleteAccount(fd);
                    if (result?.error) setDeleteError(result.error);
                  });
                }}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity disabled:opacity-50"
                style={{ background: "#dc2626" }}
              >
                {isPendingDelete ? "Deleting…" : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
