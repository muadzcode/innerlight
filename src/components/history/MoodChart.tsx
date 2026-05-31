"use client";

import { useState } from "react";
import { AURA_VISUAL } from "@/lib/aura-config";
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

const MOOD_SCORE: Record<AuraState, number> = {
  radiant: 5,
  calm:    4,
  neutral: 3,
  cloudy:  2,
  misty:   1,
};

const MOOD_LABEL: Record<AuraState, string> = {
  radiant: "Wonderful",
  calm:    "Pretty good",
  neutral: "Just okay",
  cloudy:  "A bit low",
  misty:   "Struggling",
};

const W = 300;
const H = 100;
const PAD_X = 10;
const PAD_Y = 12;
const INNER_H = H - PAD_Y * 2;

function scoreToY(score: number): number {
  // score 1–5 → y INNER_H → 0 (flip: higher score = lower y = higher on screen)
  return PAD_Y + INNER_H - ((score - 1) / 4) * INNER_H;
}

function buildDaySlots(logs: MoodLogRow[], days: number) {
  const slots: { date: string; label: string; entry: MoodLogRow | null }[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const shortLabel = d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });

    // Most recent log for this calendar day
    const entry =
      logs
        .filter((l) => l.created_at.slice(0, 10) === dateStr)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))[0] ?? null;

    slots.push({ date: dateStr, label: shortLabel, entry });
  }
  return slots;
}

export function MoodChart({ logs }: Props) {
  const [days, setDays] = useState<7 | 30>(7);
  const [tooltip, setTooltip] = useState<{
    x: number; y: number; slot: ReturnType<typeof buildDaySlots>[number];
  } | null>(null);

  const slots = buildDaySlots(logs, days);
  const filled = slots.filter((s) => s.entry !== null);

  // Build polyline points from filled slots only
  const points = slots
    .map((slot, i) => {
      if (!slot.entry) return null;
      const x = PAD_X + (i / (slots.length - 1)) * (W - PAD_X * 2);
      const y = scoreToY(MOOD_SCORE[slot.entry.mood]);
      return { x, y, slot };
    })
    .filter(Boolean) as { x: number; y: number; slot: (typeof slots)[number] }[];

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  // Y-axis reference lines
  const yLines = [5, 4, 3, 2, 1] as const;

  // X-axis labels — show every nth to avoid crowding
  const labelEvery = days === 7 ? 1 : 5;

  return (
    <div
      className="rounded-comfy px-4 py-4 space-y-3"
      style={{
        background: "rgba(255,255,255,0.65)",
        border: "1.5px solid rgba(203,213,225,0.4)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-600">Mood trend</h2>
        <div className="flex gap-1">
          {([7, 30] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className="text-xs px-2.5 py-1 rounded-lg transition-colors"
              style={{
                background: days === d ? "#e0e7ff" : "transparent",
                color: days === d ? "#4f46e5" : "#94a3b8",
                fontWeight: days === d ? 600 : 400,
              }}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      {filled.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-6">
          No check-ins in the last {days} days.
        </p>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full"
            style={{ height: 110, overflow: "visible" }}
            aria-label={`Mood trend for the last ${days} days`}
          >
            {/* Y-axis reference lines */}
            {yLines.map((score) => {
              const y = scoreToY(score);
              const mood = Object.entries(MOOD_SCORE).find(
                ([, v]) => v === score,
              )?.[0] as AuraState;
              return (
                <g key={score}>
                  <line
                    x1={PAD_X}
                    y1={y}
                    x2={W - PAD_X}
                    y2={y}
                    stroke="rgba(203,213,225,0.4)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={PAD_X - 2}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="6"
                    fill="rgba(148,163,184,0.8)"
                  >
                    {AURA_VISUAL[mood].orbColor
                      ? MOOD_LABEL[mood].split(" ")[0]
                      : ""}
                  </text>
                </g>
              );
            })}

            {/* Trend line */}
            {points.length > 1 && (
              <polyline
                points={polyline}
                fill="none"
                stroke="rgba(167,139,250,0.5)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Dots */}
            {points.map(({ x, y, slot }) => {
              const mood = slot.entry!.mood;
              const color = AURA_VISUAL[mood].orbColor;
              return (
                <g key={slot.date}>
                  {/* Outer ring */}
                  <circle
                    cx={x}
                    cy={y}
                    r={6}
                    fill={`${color}30`}
                    stroke={`${color}80`}
                    strokeWidth="1"
                  />
                  {/* Inner dot */}
                  <circle
                    cx={x}
                    cy={y}
                    r={3.5}
                    fill={color}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={() => setTooltip({ x, y, slot })}
                    onMouseLeave={() => setTooltip(null)}
                    onTouchStart={() => setTooltip({ x, y, slot })}
                    onTouchEnd={() => setTimeout(() => setTooltip(null), 1800)}
                  />
                </g>
              );
            })}

            {/* X-axis labels */}
            {slots.map((slot, i) => {
              if (i % labelEvery !== 0 && i !== slots.length - 1) return null;
              const x = PAD_X + (i / (slots.length - 1)) * (W - PAD_X * 2);
              return (
                <text
                  key={slot.date}
                  x={x}
                  y={H + 10}
                  textAnchor="middle"
                  fontSize="6.5"
                  fill="rgba(148,163,184,0.9)"
                >
                  {slot.label}
                </text>
              );
            })}
          </svg>

          {/* Tooltip */}
          {tooltip && tooltip.slot.entry && (
            <div
              className="absolute z-10 rounded-lg px-2.5 py-1.5 text-xs pointer-events-none"
              style={{
                left: `${(tooltip.x / W) * 100}%`,
                top: `${(tooltip.y / H) * 100}%`,
                transform: "translate(-50%, -120%)",
                background: "rgba(30,30,40,0.85)",
                color: "#fff",
                backdropFilter: "blur(6px)",
                whiteSpace: "nowrap",
              }}
            >
              <span>{tooltip.slot.entry.emoji} </span>
              <span className="font-medium">
                {MOOD_LABEL[tooltip.slot.entry.mood]}
              </span>
              <span className="opacity-60 ml-1">
                {new Date(tooltip.slot.entry.created_at).toLocaleDateString(
                  undefined,
                  { month: "short", day: "numeric" },
                )}
              </span>
              {tooltip.slot.entry.note && (
                <div className="opacity-75 mt-0.5 max-w-[180px] truncate">
                  {tooltip.slot.entry.note}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
        {(["radiant", "calm", "neutral", "cloudy", "misty"] as AuraState[]).map(
          (mood) => (
            <div key={mood} className="flex items-center gap-1">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ background: AURA_VISUAL[mood].orbColor }}
              />
              <span className="text-[10px] text-slate-400">
                {MOOD_LABEL[mood]}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
