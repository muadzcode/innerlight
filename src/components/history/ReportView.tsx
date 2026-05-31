"use client";

import { AURA_VISUAL } from "@/lib/aura-config";
import type { AuraState } from "@/types";

const MOOD_SCORE: Record<AuraState, number> = {
  radiant: 5, calm: 4, neutral: 3, cloudy: 2, misty: 1,
};

const MOOD_LABEL: Record<AuraState, string> = {
  radiant: "Wonderful",
  calm:    "Pretty good",
  neutral: "Just okay",
  cloudy:  "A bit low",
  misty:   "Really struggling",
};

interface Props {
  data: {
    name: string;
    exportedAt: string;
    moodLogs: { mood: AuraState; label: string; emoji: string; note: string | null; created_at: string }[];
    bursts: { prompt: string; content: string | null; is_released: boolean; created_at: string }[];
    emotions: { label: string; emoji: string; mood: AuraState; created_at: string }[];
  };
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short", year: "numeric", month: "short", day: "numeric",
  });
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function moodFrequency(logs: Props["data"]["moodLogs"]) {
  const counts: Record<string, number> = {};
  for (const l of logs) counts[l.mood] = (counts[l.mood] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function averageMood(logs: Props["data"]["moodLogs"]): string {
  if (!logs.length) return "—";
  const avg = logs.reduce((s, l) => s + MOOD_SCORE[l.mood], 0) / logs.length;
  if (avg >= 4.5) return "Wonderful";
  if (avg >= 3.5) return "Pretty good";
  if (avg >= 2.5) return "Just okay";
  if (avg >= 1.5) return "A bit low";
  return "Really struggling";
}

function MiniChart({ logs }: { logs: Props["data"]["moodLogs"] }) {
  const W = 500, H = 80, PAD_X = 12, PAD_Y = 10, LABEL_H = 16;
  const last30 = logs.slice(0, 30).reverse();
  if (!last30.length) return null;

  const innerH = H - PAD_Y * 2;

  const points = last30.map((l, i) => {
    const x = PAD_X + (i / Math.max(last30.length - 1, 1)) * (W - PAD_X * 2);
    const y = PAD_Y + (1 - (MOOD_SCORE[l.mood] - 1) / 4) * innerH;
    return { x, y, mood: l.mood, date: l.created_at };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  // Show first, middle, last date labels
  const labelIndices = new Set([0, Math.floor((last30.length - 1) / 2), last30.length - 1]);

  return (
    <svg viewBox={`0 0 ${W} ${H + LABEL_H}`} className="w-full" style={{ height: 96 }}>
      <polyline
        points={polyline}
        fill="none"
        stroke="#a78bfa"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.6"
      />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r={3} fill={AURA_VISUAL[p.mood].orbColor} />
          {labelIndices.has(i) && (
            <text
              x={p.x}
              y={H + LABEL_H - 2}
              textAnchor="middle"
              fontSize="8"
              fill="rgba(148,163,184,0.9)"
            >
              {new Date(p.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function ReportView({ data }: Props) {
  const { name, exportedAt, moodLogs, bursts, emotions } = data;
  const keptBursts = bursts.filter((b) => !b.is_released && b.content);
  const releasedCount = bursts.filter((b) => b.is_released).length;
  const freq = moodFrequency(moodLogs);
  const avgMood = averageMood(moodLogs);

  const dateRange =
    moodLogs.length > 1
      ? `${fmt(moodLogs[moodLogs.length - 1].created_at)} — ${fmt(moodLogs[0].created_at)}`
      : moodLogs.length === 1
      ? fmt(moodLogs[0].created_at)
      : "No check-ins yet";

  // Top emotions from jar
  const emotionCounts: Record<string, { count: number; emoji: string }> = {};
  for (const e of emotions) {
    if (!emotionCounts[e.label]) emotionCounts[e.label] = { count: 0, emoji: e.emoji };
    emotionCounts[e.label].count++;
  }
  const topEmotions = Object.entries(emotionCounts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8);

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .report-page { padding: 0 !important; background: white !important; }
        }
      `}</style>

      <div
        className="report-page min-h-dvh px-6 py-10 max-w-2xl mx-auto"
        style={{ background: "linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%)" }}
      >
        {/* Back + Print buttons */}
        <div className="no-print flex items-center justify-between mb-8">
          <a
            href="/history"
            className="text-sm text-slate-400 hover:text-slate-600 transition-colors"
          >
            ← Back to History
          </a>
          <button
            type="button"
            onClick={() => setTimeout(() => window.print(), 100)}
            className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg font-medium transition-colors"
            style={{ background: "#6366f1", color: "#fff" }}
          >
            Save as PDF
          </button>
        </div>

        {/* Title block */}
        <div className="mb-8">
          <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Innerlight — Personal Report</p>
          <h1 className="text-2xl font-bold text-slate-700">{name}</h1>
          <p className="text-sm text-slate-400 mt-1">
            {dateRange} · Exported {fmt(exportedAt)}
          </p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: "Check-ins", value: moodLogs.length },
            { label: "Vents kept", value: keptBursts.length },
            { label: "Released", value: releasedCount },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-comfy px-4 py-3 text-center"
              style={{ background: "rgba(255,255,255,0.8)", border: "1.5px solid rgba(203,213,225,0.4)" }}
            >
              <p className="text-2xl font-bold text-slate-700">{value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Mood trend chart */}
        {moodLogs.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-slate-600 mb-3">Mood trend</h2>
            <div
              className="rounded-comfy px-4 py-3"
              style={{ background: "rgba(255,255,255,0.8)", border: "1.5px solid rgba(203,213,225,0.4)" }}
            >
              <MiniChart logs={moodLogs} />
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                {(["radiant","calm","neutral","cloudy","misty"] as AuraState[]).map((m) => (
                  <div key={m} className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full inline-block" style={{ background: AURA_VISUAL[m].orbColor }} />
                    <span className="text-[10px] text-slate-400">{MOOD_LABEL[m]}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Mood frequency */}
        {freq.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-slate-600 mb-3">Most frequent moods</h2>
            <div className="space-y-2">
              {freq.map(([mood, count]) => {
                const m = mood as AuraState;
                const pct = Math.round((count / moodLogs.length) * 100);
                return (
                  <div key={mood} className="flex items-center gap-3">
                    <span className="text-base w-6 text-center">
                      {AURA_VISUAL[m].orbColor ? (
                        <span style={{ color: AURA_VISUAL[m].orbColor }}>●</span>
                      ) : null}
                    </span>
                    <span className="text-sm text-slate-600 w-28">{MOOD_LABEL[m]}</span>
                    <div className="flex-1 h-1.5 rounded-full" style={{ background: "rgba(203,213,225,0.4)" }}>
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, background: AURA_VISUAL[m].orbColor }}
                      />
                    </div>
                    <span className="text-xs text-slate-400 w-10 text-right">{count}×</span>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-slate-400 mt-2">Overall average: <strong>{avgMood}</strong></p>
          </section>
        )}

        {/* Top emotions from jar */}
        {topEmotions.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-slate-600 mb-3">Most logged emotions</h2>
            <div className="flex flex-wrap gap-2">
              {topEmotions.map(([label, { count, emoji }]) => (
                <div
                  key={label}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full"
                  style={{ background: "rgba(255,255,255,0.8)", border: "1.5px solid rgba(203,213,225,0.4)", color: "#475569" }}
                >
                  <span>{emoji}</span>
                  <span>{label}</span>
                  <span className="text-xs text-slate-400">×{count}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Check-in log */}
        {moodLogs.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-slate-600 mb-3">Check-in log</h2>
            <div className="space-y-2">
              {moodLogs.map((l, i) => (
                <div
                  key={i}
                  className="rounded-comfy px-4 py-3"
                  style={{ background: "rgba(255,255,255,0.7)", border: `1.5px solid ${AURA_VISUAL[l.mood].orbColor}30` }}
                >
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-base">{l.emoji}</span>
                    <span className="text-sm font-medium" style={{ color: AURA_VISUAL[l.mood].textAccent }}>
                      {MOOD_LABEL[l.mood]}
                    </span>
                    <span className="text-xs text-slate-400">
                      {fmt(l.created_at)} · {fmtTime(l.created_at)}
                    </span>
                  </div>
                  {l.note && (
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">{l.note}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Kept vents */}
        {keptBursts.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-slate-600 mb-1">Private thoughts</h2>
            <p className="text-xs text-slate-400 mb-3">
              These were kept quietly — not released. Include only what you're comfortable sharing.
            </p>
            <div className="space-y-3">
              {keptBursts.map((b, i) => (
                <div
                  key={i}
                  className="rounded-comfy px-4 py-3"
                  style={{ background: "rgba(255,255,255,0.7)", border: "1.5px solid rgba(203,213,225,0.4)" }}
                >
                  <p className="text-xs text-slate-400 italic mb-1">{b.prompt}</p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{b.content}</p>
                  <p className="text-xs text-slate-400 mt-1">{fmt(b.created_at)} · {fmtTime(b.created_at)}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <div className="border-t border-slate-200 pt-6 text-center">
          <p className="text-xs text-slate-400">
            Generated by Innerlight · {fmt(exportedAt)} · For personal use and clinical reference only.
          </p>
        </div>
      </div>
    </>
  );
}
