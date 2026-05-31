"use client";

import { useTransition, useState } from "react";
import { Trash2, Share2, Wind, Copy, Check } from "lucide-react";
import { deleteBurst } from "@/lib/actions/history.actions";
import { releaseBurst } from "@/lib/actions/vent.actions";

interface BurstRow {
  id: string;
  prompt: string;
  content: string | null;
  is_released: boolean;
  released_at: string | null;
  input_method: string | null;
  created_at: string;
}

interface Props {
  bursts: BurstRow[];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function shareOrCopy(text: string): Promise<"shared" | "copied" | "fallback"> {
  if (navigator.share) {
    await navigator.share({ text });
    return "shared";
  }
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return "copied";
  }
  // HTTP context — clipboard API unavailable; use legacy execCommand
  const el = document.createElement("textarea");
  el.value = text;
  el.style.position = "fixed";
  el.style.opacity = "0";
  document.body.appendChild(el);
  el.focus();
  el.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(el);
  return ok ? "copied" : "fallback";
}

function KeptCard({
  burst,
  onRemove,
}: {
  burst: BurstRow;
  onRemove: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmRelease, setConfirmRelease] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "fallback">("idle");

  function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); setConfirmRelease(false); return; }
    startTransition(async () => {
      await deleteBurst(burst.id);
      onRemove();
    });
  }

  function handleRelease() {
    if (!confirmRelease) { setConfirmRelease(true); setConfirmDelete(false); return; }
    startTransition(async () => {
      await releaseBurst(burst.id);
      onRemove();
    });
  }

  function handleShare() {
    if (!burst.content) return;
    shareOrCopy(burst.content).then((result) => {
      if (result === "copied" || result === "fallback") {
        setCopyState(result);
        setTimeout(() => setCopyState("idle"), 2500);
      }
    });
  }

  // Dismiss confirm states when clicking elsewhere isn't needed —
  // tapping a different action button will switch the confirm state.

  return (
    <div
      className="rounded-comfy px-4 py-4 space-y-3"
      style={{
        background: "rgba(255,255,255,0.65)",
        border: "1.5px solid rgba(203,213,225,0.5)",
        backdropFilter: "blur(10px)",
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-2 justify-between">
        <div className="min-w-0">
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">
            {formatDate(burst.created_at)} · {formatTime(burst.created_at)}
          </p>
          <p className="text-xs text-slate-400 mt-0.5 italic truncate">{burst.prompt}</p>
        </div>
        <span
          className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full"
          style={{ background: "#e0f2fe", color: "#0369a1" }}
        >
          kept quietly
        </span>
      </div>

      {/* Content */}
      <p className="text-sm text-slate-700 leading-relaxed break-words whitespace-pre-wrap">
        {burst.content}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap pt-1">
        {/* Share */}
        <button
          type="button"
          onClick={handleShare}
          disabled={isPending}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
          style={{ background: "#f1f5f9", color: "#475569" }}
          aria-label="Share this thought"
        >
          {copyState === "copied" ? (
            <><Check size={13} /><span>Copied</span></>
          ) : copyState === "fallback" ? (
            <><Check size={13} /><span>Done</span></>
          ) : (
            <><Share2 size={13} /><span>Share</span></>
          )}
        </button>

        {/* Release */}
        <button
          type="button"
          onClick={handleRelease}
          disabled={isPending}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
          style={{
            background: confirmRelease ? "#fef3c7" : "#f1f5f9",
            color: confirmRelease ? "#92400e" : "#475569",
          }}
          aria-label={confirmRelease ? "Confirm release" : "Release this thought"}
        >
          <Wind size={13} />
          <span>{confirmRelease ? "Release? (can't undo)" : "Release it"}</span>
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={handleDelete}
          disabled={isPending}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors ml-auto"
          style={{
            background: confirmDelete ? "#fee2e2" : "transparent",
            color: confirmDelete ? "#ef4444" : "#cbd5e1",
          }}
          aria-label={confirmDelete ? "Confirm delete" : "Delete this thought"}
        >
          <Trash2 size={13} />
          <span>{confirmDelete ? "Sure?" : "Delete"}</span>
        </button>
      </div>
    </div>
  );
}

function ReleasedCard({ burst }: { burst: BurstRow }) {
  return (
    <div
      className="rounded-comfy px-4 py-3 flex items-start gap-3"
      style={{
        background: "rgba(241,245,249,0.5)",
        border: "1.5px solid rgba(203,213,225,0.3)",
      }}
    >
      <Wind size={16} className="shrink-0 mt-0.5 opacity-30" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-slate-400">
          {formatDate(burst.created_at)} · {formatTime(burst.created_at)}
        </p>
        <p className="text-xs text-slate-400 italic mt-0.5 truncate">{burst.prompt}</p>
        <p className="text-xs text-slate-400 mt-1.5 italic">
          This thought was released into the wind.
        </p>
      </div>
      <span
        className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full"
        style={{ background: "#f1f5f9", color: "#94a3b8" }}
      >
        released
      </span>
    </div>
  );
}

export function VentHistory({ bursts: initialBursts }: Props) {
  const [bursts, setBursts] = useState(initialBursts);

  const kept = bursts.filter((b) => !b.is_released && b.content !== null);
  const released = bursts.filter((b) => b.is_released);

  const remove = (id: string) =>
    setBursts((prev) => prev.filter((b) => b.id !== id));

  if (bursts.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400 text-sm">
        Nothing here yet. Your vents will appear once you write something.
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-2">
      {kept.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Kept quietly ({kept.length})
          </h2>
          <div className="space-y-3">
            {kept.map((b) => (
              <KeptCard key={b.id} burst={b} onRemove={() => remove(b.id)} />
            ))}
          </div>
        </section>
      )}

      {released.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Released ({released.length})
          </h2>
          <div className="space-y-2">
            {released.map((b) => (
              <ReleasedCard key={b.id} burst={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
