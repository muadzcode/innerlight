"use client";

import { useTransition, useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteMoodLog } from "@/lib/actions/history.actions";
import { AURA_VISUAL, MOOD_OPTIONS } from "@/lib/aura-config";
import type { AuraState } from "@/types";

interface MoodLogRow {
  id: string;
  mood: AuraState;
  label: string;
  emoji: string;
  note: string | null;
  created_at: string;
}

interface Props {
  logs: MoodLogRow[];
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function MoodLogCard({ log, onDelete }: { log: MoodLogRow; onDelete: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const visual = AURA_VISUAL[log.mood];
  const moodLabel = MOOD_OPTIONS.find((o) => o.state === log.mood)?.label ?? log.label;

  function handleDelete() {
    if (!confirming) { setConfirming(true); return; }
    startTransition(async () => {
      await deleteMoodLog(log.id);
      onDelete();
    });
  }

  return (
    <div
      className="rounded-comfy px-4 py-3 flex gap-3 items-start"
      style={{
        background: `${visual.orbColor}14`,
        border: `1.5px solid ${visual.orbColor}30`,
      }}
    >
      {/* Emoji */}
      <span className="text-2xl shrink-0 mt-0.5" aria-hidden="true">
        {log.emoji}
      </span>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-semibold text-sm" style={{ color: visual.textAccent }}>
            {moodLabel}
          </span>
          <span className="text-xs text-slate-400">
            {formatDate(log.created_at)} · {formatTime(log.created_at)}
          </span>
        </div>
        {log.note && (
          <p className="mt-1 text-sm text-slate-600 leading-relaxed break-words">
            {log.note}
          </p>
        )}
      </div>

      {/* Delete */}
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        aria-label={confirming ? "Confirm delete" : "Delete this check-in"}
        className="shrink-0 flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-xs transition-colors"
        style={{
          color: confirming ? "#ef4444" : "#94a3b8",
          background: confirming ? "#fee2e2" : "transparent",
        }}
      >
        <Trash2 size={15} strokeWidth={1.8} aria-hidden="true" />
        {confirming && <span className="text-[10px] font-medium">Sure?</span>}
      </button>
    </div>
  );
}

export function CheckinHistory({ logs: initialLogs }: Props) {
  const [logs, setLogs] = useState(initialLogs);

  if (logs.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400 text-sm">
        No check-ins yet. Log how you're feeling from the Check in tab.
      </div>
    );
  }

  return (
    <div className="space-y-3 pb-2">
      {logs.map((log) => (
        <MoodLogCard
          key={log.id}
          log={log}
          onDelete={() => setLogs((prev) => prev.filter((l) => l.id !== log.id))}
        />
      ))}
    </div>
  );
}
