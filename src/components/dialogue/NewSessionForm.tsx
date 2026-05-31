"use client";

import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { createSession } from "@/lib/actions/dialogue.actions";
import type { DialogueSession } from "@/lib/actions/dialogue.actions";

const SUGGESTIONS = [
  "Future Me", "Younger Me", "The Critic", "The Supporter",
  "My Anxious Side", "The Calm Part", "My Honest Self",
];

interface Props {
  onCreated: (session: DialogueSession) => void;
  onCancel: () => void;
}

export function NewSessionForm({ onCreated, onCancel }: Props) {
  const [title, setTitle] = useState("");
  const [participants, setParticipants] = useState<string[]>(["Me"]);
  const [draft, setDraft] = useState("");
  const [isPending, startTransition] = useTransition();

  function addParticipant(name: string) {
    const trimmed = name.trim();
    if (!trimmed || participants.includes(trimmed) || participants.length >= 5) return;
    setParticipants((p) => [...p, trimmed]);
    setDraft("");
  }

  function removeParticipant(name: string) {
    if (participants.length <= 1) return;
    setParticipants((p) => p.filter((n) => n !== name));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || participants.length < 2) return;
    startTransition(async () => {
      const session = await createSession(title, participants);
      onCreated(session);
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-comfy px-5 py-5 space-y-5"
      style={{
        background: "rgba(255,255,255,0.7)",
        border: "1.5px solid rgba(203,213,225,0.5)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Title */}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Session name
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Sunday check-in, Before the meeting..."
          maxLength={100}
          required
          className="w-full rounded-xl px-4 py-2.5 text-sm text-slate-700 bg-white/70 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-300 placeholder:text-slate-400"
        />
      </div>

      {/* Participants */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
          Voices in this conversation
        </label>
        <p className="text-xs text-slate-400">Add at least 2. You'll write for all of them.</p>

        {/* Current participants */}
        <div className="flex flex-wrap gap-2">
          {participants.map((name) => (
            <span
              key={name}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
              style={{ background: "#ede9fe", color: "#6d28d9" }}
            >
              {name}
              {name !== "Me" && (
                <button
                  type="button"
                  onClick={() => removeParticipant(name)}
                  aria-label={`Remove ${name}`}
                >
                  <X size={11} />
                </button>
              )}
            </span>
          ))}
        </div>

        {/* Add participant input */}
        {participants.length < 5 && (
          <div className="flex gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); addParticipant(draft); }
              }}
              placeholder="Add a voice..."
              maxLength={50}
              className="flex-1 rounded-xl px-3 py-2 text-sm bg-white/70 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-300 placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={() => addParticipant(draft)}
              className="px-3 py-2 rounded-xl text-sm font-medium"
              style={{ background: "#ede9fe", color: "#6d28d9" }}
            >
              <Plus size={16} />
            </button>
          </div>
        )}

        {/* Suggestions */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {SUGGESTIONS.filter((s) => !participants.includes(s)).slice(0, 5).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addParticipant(s)}
              className="text-xs px-2.5 py-1 rounded-full transition-colors"
              style={{ background: "#f1f5f9", color: "#64748b" }}
            >
              + {s}
            </button>
          ))}
        </div>
      </div>

      {participants.length < 2 && (
        <p className="text-xs text-amber-500">Add at least one more voice to start.</p>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-xl text-sm text-slate-500 transition-colors"
          style={{ background: "#f1f5f9" }}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending || !title.trim() || participants.length < 2}
          className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
          style={{ background: "#6d28d9", color: "#fff" }}
        >
          {isPending ? "Starting…" : "Start session"}
        </button>
      </div>
    </form>
  );
}
