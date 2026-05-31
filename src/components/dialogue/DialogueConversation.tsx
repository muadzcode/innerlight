"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import { Send, StopCircle, Trash2 } from "lucide-react";
import { sendMessage, endSession, deleteMessage } from "@/lib/actions/dialogue.actions";
import type { DialogueSession, DialogueMessage } from "@/lib/actions/dialogue.actions";

const PARTICIPANT_COLORS = [
  { bg: "#ede9fe", text: "#6d28d9", bubble: "#f5f3ff" },
  { bg: "#dbeafe", text: "#1d4ed8", bubble: "#eff6ff" },
  { bg: "#dcfce7", text: "#15803d", bubble: "#f0fdf4" },
  { bg: "#fef3c7", text: "#b45309", bubble: "#fffbeb" },
  { bg: "#fce7f3", text: "#be185d", bubble: "#fdf2f8" },
];

function getColor(index: number) {
  return PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length];
}

interface Props {
  session: DialogueSession;
  initialMessages: DialogueMessage[];
  onEnded: () => void;
}

export function DialogueConversation({ session, initialMessages, onEnded }: Props) {
  const [messages, setMessages] = useState<DialogueMessage[]>(initialMessages);
  const [activeSpeaker, setActiveSpeaker] = useState(session.participants[0]);
  const [draft, setDraft] = useState("");
  const [isPending, startTransition] = useTransition();
  const [confirmEnd, setConfirmEnd] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const participantColorMap = Object.fromEntries(
    session.participants.map((p, i) => [p, getColor(i)])
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend() {
    if (!draft.trim() || isPending) return;
    const content = draft.trim();
    setDraft("");

    const optimistic: DialogueMessage = {
      id: `opt-${Date.now()}`,
      session_id: session.id,
      participant_name: activeSpeaker,
      content,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    // Advance turn to next participant
    const currentIndex = session.participants.indexOf(activeSpeaker);
    const nextSpeaker = session.participants[(currentIndex + 1) % session.participants.length];
    setActiveSpeaker(nextSpeaker);

    startTransition(async () => {
      const saved = await sendMessage(session.id, activeSpeaker, content);
      setMessages((prev) =>
        prev.map((m) => (m.id === optimistic.id ? saved : m))
      );
    });
  }

  function handleEnd() {
    if (!confirmEnd) { setConfirmEnd(true); return; }
    startTransition(async () => {
      await endSession(session.id);
      onEnded();
    });
  }

  function handleDelete(id: string) {
    if (id.startsWith("opt-")) return;
    setMessages((prev) => prev.filter((m) => m.id !== id));
    startTransition(async () => { await deleteMessage(id); });
  }

  const isEnded = !!session.ended_at;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="px-5 py-3 flex items-center justify-between shrink-0"
        style={{ borderBottom: "1px solid rgba(203,213,225,0.4)" }}
      >
        <div>
          <h2 className="text-sm font-semibold text-slate-700">{session.title}</h2>
          <div className="flex gap-1.5 mt-1 flex-wrap">
            {session.participants.map((p, i) => {
              const color = getColor(i);
              return (
                <span
                  key={p}
                  className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                  style={{ background: color.bg, color: color.text }}
                >
                  {p}
                </span>
              );
            })}
          </div>
        </div>
        {!isEnded && (
          <button
            type="button"
            onClick={handleEnd}
            disabled={isPending}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
            style={{
              background: confirmEnd ? "#fee2e2" : "#f1f5f9",
              color: confirmEnd ? "#ef4444" : "#64748b",
            }}
          >
            <StopCircle size={13} />
            {confirmEnd ? "End?" : "End session"}
          </button>
        )}
        {isEnded && (
          <span className="text-xs text-slate-400 italic">Session ended</span>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-sm text-slate-400 py-8">
            The conversation starts when you write the first message.
          </p>
        )}
        {messages.map((msg) => {
          const idx = session.participants.indexOf(msg.participant_name);
          const color = participantColorMap[msg.participant_name] ?? getColor(idx);
          const isLeft = msg.participant_name === "Me";

          return (
            <div
              key={msg.id}
              className={`flex flex-col gap-1 ${isLeft ? "items-start" : "items-end"}`}
            >
              <span
                className="text-[10px] font-semibold px-2"
                style={{ color: color.text }}
              >
                {msg.participant_name}
              </span>
              <div className="group flex items-end gap-1.5 max-w-[85%]">
                {!isLeft && (
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    aria-label="Delete message"
                  >
                    <Trash2 size={11} className="text-slate-300" />
                  </button>
                )}
                <div
                  className="px-4 py-2.5 rounded-2xl text-sm text-slate-700 leading-relaxed"
                  style={{
                    background: color.bubble,
                    borderRadius: isLeft
                      ? "4px 18px 18px 18px"
                      : "18px 4px 18px 18px",
                    border: `1px solid ${color.bg}`,
                  }}
                >
                  {msg.content}
                </div>
                {isLeft && (
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1"
                    aria-label="Delete message"
                  >
                    <Trash2 size={11} className="text-slate-300" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input — only shown if session is active */}
      {!isEnded && (
        <div
          className="px-4 py-3 shrink-0 space-y-2"
          style={{ borderTop: "1px solid rgba(203,213,225,0.4)" }}
        >
          {/* Speaker selector */}
          <div className="flex gap-1.5 flex-wrap">
            <span className="text-xs text-slate-400 self-center mr-1">Speaking as:</span>
            {session.participants.map((p, i) => {
              const color = getColor(i);
              const active = activeSpeaker === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setActiveSpeaker(p)}
                  className="text-xs px-2.5 py-1 rounded-full font-medium transition-all"
                  style={{
                    background: active ? color.bg : "#f1f5f9",
                    color: active ? color.text : "#94a3b8",
                    outline: active ? `2px solid ${color.text}40` : "none",
                  }}
                >
                  {p}
                </button>
              );
            })}
          </div>

          {/* Text input */}
          <div className="flex gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value.slice(0, 2000))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={`${activeSpeaker} says…`}
              rows={2}
              className="flex-1 resize-none rounded-xl px-3 py-2.5 text-sm bg-white/70 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-300 placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={!draft.trim() || isPending}
              className="self-end px-3 py-2.5 rounded-xl transition-colors disabled:opacity-40"
              style={{ background: "#6d28d9", color: "#fff" }}
              aria-label="Send"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-[10px] text-slate-400">Enter to send · Shift+Enter for new line</p>
        </div>
      )}
    </div>
  );
}
