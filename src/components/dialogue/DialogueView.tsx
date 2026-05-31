"use client";

import { useState, useTransition } from "react";
import { Plus, MessageCircle, ChevronRight, Trash2 } from "lucide-react";
import { NewSessionForm } from "./NewSessionForm";
import { DialogueConversation } from "./DialogueConversation";
import { getMessages, deleteSession } from "@/lib/actions/dialogue.actions";
import type { DialogueSession, DialogueMessage } from "@/lib/actions/dialogue.actions";

interface Props {
  initialSessions: DialogueSession[];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short", day: "numeric", year: "numeric",
  });
}

export function DialogueView({ initialSessions }: Props) {
  const [sessions, setSessions] = useState<DialogueSession[]>(initialSessions);
  const [view, setView] = useState<"list" | "new" | "conversation">("list");
  const [activeSession, setActiveSession] = useState<DialogueSession | null>(null);
  const [activeMessages, setActiveMessages] = useState<DialogueMessage[]>([]);
  const [isPending, startTransition] = useTransition();

  function handleCreated(session: DialogueSession) {
    setSessions((prev) => [session, ...prev]);
    setActiveSession(session);
    setActiveMessages([]);
    setView("conversation");
  }

  function handleOpen(session: DialogueSession) {
    startTransition(async () => {
      const msgs = await getMessages(session.id);
      setActiveSession(session);
      setActiveMessages(msgs);
      setView("conversation");
    });
  }

  function handleDelete(id: string) {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    startTransition(async () => { await deleteSession(id); });
  }

  function handleEnded() {
    if (!activeSession) return;
    const updated = { ...activeSession, ended_at: new Date().toISOString() };
    setSessions((prev) => prev.map((s) => s.id === updated.id ? updated : s));
    setActiveSession(updated);
  }

  // ── Conversation view ──────────────────────────────────────────────────────
  if (view === "conversation" && activeSession) {
    return (
      <div
        className="flex flex-col pb-24"
        style={{
          minHeight: "100dvh",
          background: "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)",
        }}
      >
        {/* Back bar */}
        <div
          className="px-5 py-3 flex items-center gap-3"
          style={{ borderBottom: "1px solid rgba(203,213,225,0.4)", background: "rgba(255,255,255,0.6)", backdropFilter: "blur(12px)" }}
        >
          <button
            type="button"
            onClick={() => setView("list")}
            className="text-sm text-violet-500 hover:text-violet-700"
          >
            ← All sessions
          </button>
        </div>
        <DialogueConversation
          session={activeSession}
          initialMessages={activeMessages}
          onEnded={handleEnded}
        />
      </div>
    );
  }

  // ── List view ──────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-dvh px-5 pt-12 pb-32"
      style={{ background: "linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-700">Self-dialogue</h1>
          <p className="text-sm text-slate-400 mt-0.5">Talk to yourself — different voices, one person.</p>
        </div>
        <button
          type="button"
          onClick={() => setView("new")}
          className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-xl font-medium"
          style={{ background: "#6d28d9", color: "#fff" }}
        >
          <Plus size={15} />
          New
        </button>
      </div>

      {/* New session form */}
      {view === "new" && (
        <div className="mb-6">
          <NewSessionForm
            onCreated={handleCreated}
            onCancel={() => setView("list")}
          />
        </div>
      )}

      {/* Session list */}
      {sessions.length === 0 && view !== "new" && (
        <div className="text-center py-16 space-y-3">
          <p className="text-4xl">💬</p>
          <p className="text-slate-500 text-sm">No sessions yet.</p>
          <p className="text-slate-400 text-xs">
            Start a session and give your inner voices a name.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="rounded-comfy px-4 py-3 flex items-center gap-3"
            style={{
              background: "rgba(255,255,255,0.65)",
              border: "1.5px solid rgba(203,213,225,0.4)",
              backdropFilter: "blur(10px)",
            }}
          >
            <MessageCircle
              size={18}
              className="shrink-0"
              style={{ color: session.ended_at ? "#cbd5e1" : "#7c3aed" }}
            />
            <button
              type="button"
              onClick={() => handleOpen(session)}
              className="flex-1 text-left min-w-0"
              disabled={isPending}
            >
              <p className="text-sm font-medium text-slate-700 truncate">{session.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {session.participants.join(" · ")} · {formatDate(session.created_at)}
                {session.ended_at ? " · ended" : " · active"}
              </p>
            </button>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleDelete(session.id)}
                className="p-1.5 rounded-lg transition-colors hover:bg-red-50"
                aria-label="Delete session"
              >
                <Trash2 size={14} className="text-slate-300 hover:text-red-400" />
              </button>
              <ChevronRight size={16} className="text-slate-300" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
