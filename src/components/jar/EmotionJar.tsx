"use client";

import { useState, useTransition } from "react";
import { ChevronDown } from "lucide-react";
import { addEmotion, removeEmotion } from "@/lib/actions/jar.actions";
import { CrisisResources } from "@/components/ui/CrisisResources";
import type { AuraState } from "@/types";
import type { EmotionEntry } from "@/lib/actions/jar.actions";

// ─── Emotion chip definitions ─────────────────────────────────────────────────

const EMOTION_CHIPS: { label: string; emoji: string; mood: AuraState }[] = [
  // Radiant
  { label: "Grateful",    emoji: "🌟", mood: "radiant" },
  { label: "Proud",       emoji: "💛", mood: "radiant" },
  { label: "Excited",     emoji: "✨", mood: "radiant" },
  { label: "Hopeful",     emoji: "🌅", mood: "radiant" },
  // Calm
  { label: "Peaceful",    emoji: "🌿", mood: "calm" },
  { label: "Content",     emoji: "☕", mood: "calm" },
  { label: "Focused",     emoji: "🎯", mood: "calm" },
  { label: "Okay",        emoji: "🙂", mood: "calm" },
  // Neutral
  { label: "Meh",         emoji: "😐", mood: "neutral" },
  { label: "Tired",       emoji: "😴", mood: "neutral" },
  { label: "Unsure",      emoji: "🤔", mood: "neutral" },
  { label: "Bored",       emoji: "😑", mood: "neutral" },
  // Cloudy
  { label: "Anxious",     emoji: "😰", mood: "cloudy" },
  { label: "Sad",         emoji: "😢", mood: "cloudy" },
  { label: "Frustrated",  emoji: "😤", mood: "cloudy" },
  { label: "Overwhelmed", emoji: "🌊", mood: "cloudy" },
  // Misty
  { label: "Numb",        emoji: "🌑", mood: "misty" },
  { label: "Empty",       emoji: "🫙", mood: "misty" },
  { label: "Hopeless",    emoji: "🌫️", mood: "misty" },
  { label: "Lost",        emoji: "🔮", mood: "misty" },
];

// Mood weight for blend calculation (0 = darkest, 1 = brightest)
const MOOD_WEIGHT: Record<AuraState, number> = {
  radiant: 1.0,
  calm:    0.75,
  neutral: 0.5,
  cloudy:  0.25,
  misty:   0.0,
};

// Jar fill colors blended from logged emotions
const MOOD_FILL: Record<AuraState, string> = {
  radiant: "#f7b87a",
  calm:    "#6dd0be",
  neutral: "#c3b5fb",
  cloudy:  "#8faed2",
  misty:   "#a9b3cb",
};

// ─── Jar SVG ─────────────────────────────────────────────────────────────────

function JarVisual({
  entries,
  maxEntries = 10,
}: {
  entries: EmotionEntry[];
  maxEntries?: number;
}) {
  const fillPct = Math.min(entries.length / maxEntries, 1);
  const fillHeight = fillPct * 100; // % of jar interior to fill

  // Blend fill color from all logged moods
  let blendColor = "#e2e8f0";
  if (entries.length > 0) {
    const avg =
      entries.reduce((sum, e) => sum + MOOD_WEIGHT[e.mood as AuraState], 0) /
      entries.length;

    if (avg >= 0.875) blendColor = MOOD_FILL.radiant;
    else if (avg >= 0.625) blendColor = MOOD_FILL.calm;
    else if (avg >= 0.375) blendColor = MOOD_FILL.neutral;
    else if (avg >= 0.125) blendColor = MOOD_FILL.cloudy;
    else blendColor = MOOD_FILL.misty;
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width="88"
        height="110"
        viewBox="0 0 88 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={`Jar is ${Math.round(fillPct * 100)}% full`}
        role="img"
      >
        {/* Jar body outline */}
        <path
          d="M18 30 Q14 34 12 42 L10 90 Q10 100 20 100 L68 100 Q78 100 78 90 L76 42 Q74 34 70 30 Z"
          fill="rgba(255,255,255,0.55)"
          stroke="rgba(148,163,184,0.5)"
          strokeWidth="2"
        />

        {/* Fill liquid — clipped to jar interior */}
        <clipPath id="jar-clip">
          <path d="M19 32 Q15 36 13 43 L11 89 Q11 98 20 98 L68 98 Q77 98 77 89 L75 43 Q73 36 69 32 Z" />
        </clipPath>
        <g clipPath="url(#jar-clip)">
          <rect
            x="11"
            y={98 - (66 * fillPct)}
            width="66"
            height={66 * fillPct}
            fill={blendColor}
            opacity="0.55"
            style={{ transition: "y 0.6s ease, height 0.6s ease, fill 0.8s ease" }}
          />
          {/* Shimmer line on liquid surface */}
          {fillPct > 0 && (
            <rect
              x="14"
              y={97 - (66 * fillPct)}
              width="60"
              height="2"
              rx="1"
              fill="rgba(255,255,255,0.6)"
              style={{ transition: "y 0.6s ease" }}
            />
          )}
        </g>

        {/* Jar neck */}
        <path
          d="M30 18 Q28 24 18 30 L70 30 Q60 24 58 18 Z"
          fill="rgba(255,255,255,0.55)"
          stroke="rgba(148,163,184,0.5)"
          strokeWidth="2"
        />

        {/* Lid */}
        <rect x="24" y="10" width="40" height="10" rx="4"
          fill="rgba(255,255,255,0.8)"
          stroke="rgba(148,163,184,0.4)"
          strokeWidth="1.5"
        />

        {/* Shine on jar glass */}
        <path
          d="M22 45 Q20 60 20 75"
          stroke="rgba(255,255,255,0.7)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      {/* Fill label */}
      <p className="text-xs text-slate-400">
        {entries.length === 0
          ? "Empty — add your first feeling"
          : entries.length >= maxEntries
          ? "Full day ✨"
          : `${entries.length} / ${maxEntries} feelings`}
      </p>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface Props {
  initialEntries: EmotionEntry[];
}

export function EmotionJar({ initialEntries }: Props) {
  const [entries, setEntries] = useState<EmotionEntry[]>(initialEntries);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const distressedCount = entries.filter((e) => e.mood === "misty").length;
  const showCrisis = distressedCount >= 2;

  function handleAdd(chip: (typeof EMOTION_CHIPS)[number]) {
    // Optimistic: add immediately, then confirm from server
    const optimistic: EmotionEntry = {
      id: `opt-${Date.now()}`,
      label: chip.label,
      emoji: chip.emoji,
      mood: chip.mood,
      created_at: new Date().toISOString(),
    };
    setEntries((prev) => [...prev, optimistic]);

    startTransition(async () => {
      const saved = await addEmotion(chip.label, chip.emoji, chip.mood);
      // Replace optimistic entry with real one
      setEntries((prev) =>
        prev.map((e) => (e.id === optimistic.id ? saved : e))
      );
    });
  }

  function handleRemove(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    startTransition(async () => {
      await removeEmotion(id);
    });
  }

  return (
    <div
      className="w-full max-w-sm rounded-comfy overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.55)",
        border: "1.5px solid rgba(203,213,225,0.4)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Collapsed header — always visible, tap to toggle */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left"
        aria-expanded={open}
        aria-controls="emotion-jar-panel"
      >
        <div className="flex items-center gap-3">
          {/* Mini jar preview */}
          <span className="text-xl" aria-hidden="true">🫙</span>
          <div>
            <p className="text-sm font-semibold text-slate-600">Today's emotional jar</p>
            <p className="text-xs text-slate-400">
              {entries.length === 0
                ? "Nothing added yet"
                : entries.slice(-3).map((e) => e.emoji).join(" ") +
                  (entries.length > 3 ? ` +${entries.length - 3} more` : "")}
            </p>
          </div>
        </div>
        <ChevronDown
          size={18}
          className="text-slate-400 shrink-0 transition-transform duration-300"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
          aria-hidden="true"
        />
      </button>

      {/* Expandable panel */}
      <div
        id="emotion-jar-panel"
        style={{
          display: open ? "block" : "none",
        }}
      >
        <div className="px-5 pb-5 space-y-4 border-t border-slate-100">
          {/* Jar visual */}
          <div className="flex justify-center pt-4">
            <JarVisual entries={entries} />
          </div>

          {/* Tagged chips of what's been logged today */}
          {entries.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {entries.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => !e.id.startsWith("opt-") && handleRemove(e.id)}
                  className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-opacity hover:opacity-70"
                  style={{
                    background: "rgba(255,255,255,0.8)",
                    border: "1px solid rgba(203,213,225,0.5)",
                    color: "#475569",
                  }}
                  aria-label={`Remove ${e.label}`}
                  title="Tap to remove"
                >
                  <span>{e.emoji}</span>
                  <span>{e.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Emotion chip picker */}
          <div className="space-y-2">
            <p className="text-xs text-slate-400">Tap what you're feeling — as many times as you need.</p>
            {(["radiant", "calm", "neutral", "cloudy", "misty"] as AuraState[]).map((mood) => (
              <div key={mood} className="flex flex-wrap gap-1.5">
                {EMOTION_CHIPS.filter((c) => c.mood === mood).map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => handleAdd(chip)}
                    disabled={isPending}
                    className="text-xs px-2.5 py-1.5 rounded-full transition-all hover:scale-105 active:scale-95"
                    style={{
                      background: `${MOOD_FILL[mood]}22`,
                      border: `1px solid ${MOOD_FILL[mood]}55`,
                      color: "#475569",
                    }}
                    aria-label={`Log ${chip.label}`}
                  >
                    {chip.emoji} {chip.label}
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Crisis resources — shown when 2+ misty emotions logged */}
          {showCrisis && (
            <div className="pt-1">
              <CrisisResources />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
