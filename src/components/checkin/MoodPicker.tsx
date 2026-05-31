"use client";

/**
 * MoodPicker
 * ─────────────────────────────────────────────────────────────────────────────
 * The "How are you?" check-in component.
 *
 * UX decisions:
 *   • Large buttons with emoji + word label — no numbers (1–10)
 *   • Vertical stack on mobile for easy thumb reach
 *   • Selected state: orb color fill + soft glow — no harsh outlines
 *   • Hover: slight scale-up — a gentle acknowledgement, not aggressive
 *   • Optional note textarea only appears after a selection is made
 *     (reduces cognitive load for low-energy users)
 */

import { useState, useTransition } from "react";
import { MOOD_OPTIONS, AURA_VISUAL } from "@/lib/aura-config";
import { submitMoodLog } from "@/lib/actions/checkin.actions";
import { ComfyButton } from "@/components/ui/ComfyButton";
import { CrisisResources } from "@/components/ui/CrisisResources";
import type { AuraState } from "@/types";

export function MoodPicker() {
  const [selected, setSelected] = useState<AuraState | null>(null);
  const [note, setNote]         = useState("");
  const [done, setDone]         = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    if (!selected) return;
    startTransition(async () => {
      await submitMoodLog(selected, note || undefined);
      setDone(true);
    });
  }

  if (done && selected) {
    const visual = AURA_VISUAL[selected];
    return (
      <div
        className="min-h-dvh flex flex-col items-center justify-center gap-6 px-6 text-center transition-all duration-700"
        style={{
          background: `linear-gradient(135deg, ${visual.gradientFrom}, ${visual.gradientTo})`,
        }}
        aria-live="polite"
      >
        <span className="text-6xl animate-fade-up">
          {MOOD_OPTIONS.find((o) => o.state === selected)?.emoji}
        </span>
        <p
          className="text-xl font-semibold animate-fade-up"
          style={{ color: visual.textAccent, animationDelay: "80ms" }}
        >
          {visual.greeting}
        </p>
        {selected === "misty" && (
          <div className="w-full max-w-sm animate-fade-up" style={{ animationDelay: "160ms" }}>
            <CrisisResources />
          </div>
        )}
        <a
          href="/dashboard"
          className="text-sm underline-offset-2 underline opacity-60 hover:opacity-100 transition-opacity"
          style={{ color: visual.textAccent }}
        >
          Go to your Aura →
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mood buttons */}
      <div
        role="radiogroup"
        aria-label="How are you feeling?"
        className="flex flex-col gap-3"
      >
        {MOOD_OPTIONS.map((option) => {
          const visual = AURA_VISUAL[option.state];
          const isSelected = selected === option.state;

          return (
            <button
              key={option.state}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${option.label} — ${option.description}`}
              onClick={() => setSelected(option.state)}
              className="flex items-center gap-4 rounded-comfy px-5 py-4 text-left transition-all duration-150 hover:scale-[1.01]"
              style={{
                background: isSelected
                  ? `${visual.orbColor}22`
                  : "rgba(255,255,255,0.65)",
                border: isSelected
                  ? `2px solid ${visual.orbColor}`
                  : "2px solid rgba(255,255,255,0.6)",
                backdropFilter: "blur(10px)",
                boxShadow: isSelected ? visual.orbGlow.replace(/rgba/, "rgba") : undefined,
                minHeight: "64px", // Extra tall for easy tapping
                transform: isSelected ? "scale(1.01)" : "scale(1)",
              }}
            >
              <span className="text-3xl" aria-hidden="true">
                {option.emoji}
              </span>
              <div>
                <p
                  className="font-semibold text-base leading-tight"
                  style={{ color: visual.textAccent }}
                >
                  {option.label}
                </p>
                <p className="text-xs mt-0.5 text-slate-500">
                  {option.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Crisis resources — only shown when misty is selected */}
      {selected === "misty" && (
        <div className="animate-float-in">
          <CrisisResources />
        </div>
      )}

      {/* Optional note — only shown after selection */}
      {selected && (
        <div className="animate-float-in space-y-2">
          <label
            htmlFor="mood-note"
            className="block text-sm text-slate-500"
          >
            Want to add a note? <span className="opacity-60">(totally optional)</span>
          </label>
          <textarea
            id="mood-note"
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 280))}
            rows={3}
            maxLength={280}
            placeholder="Just for you. No one else can see this."
            className="w-full resize-none rounded-comfy px-4 py-3 text-sm bg-white/60 backdrop-blur-sm border border-white/50 focus:outline-none focus:ring-2 focus:ring-violet-300 placeholder:text-slate-400"
            aria-label="Optional private note"
          />
          <p className="text-right text-xs text-slate-400">
            {280 - note.length} chars left
          </p>
        </div>
      )}

      {/* Submit */}
      <ComfyButton
        aura={selected ?? "neutral"}
        fullWidth
        size="lg"
        disabled={!selected}
        loading={isPending}
        onClick={handleSubmit}
      >
        {selected ? "That's how I'm feeling" : "Choose how you're feeling"}
      </ComfyButton>
    </div>
  );
}
