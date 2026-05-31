"use client";

/**
 * AuraDashboard
 * ─────────────────────────────────────────────────────────────────────────────
 * The main companion view. Wraps the entire page background with the Aura
 * state's gradient and renders the orb + message + nudge.
 *
 * This is a Client Component because it transitions smoothly when the aura
 * state changes (CSS transition on the background gradient).
 */

import { useState, useEffect } from "react";
import { AuraOrb } from "./AuraOrb";
import { AuraMessage } from "./AuraMessage";
import { GentleNudge } from "@/components/nudges/GentleNudge";
import { CrisisResources } from "@/components/ui/CrisisResources";
import { EmotionJar } from "@/components/jar/EmotionJar";
import { AURA_VISUAL, DEFAULT_AURA } from "@/lib/aura-config";
import type { AuraState } from "@/types";
import type { EmotionEntry } from "@/lib/actions/jar.actions";

interface AuraDashboardProps {
  state?: AuraState;
  displayName?: string | null;
  avatarEmoji?: string;
  checkedInToday: boolean;
  nudgeMessage: string;
  todayEmotions: EmotionEntry[];
  streakGreeting?: string | null;
  lowStreak?: number;
  isReflectionDay?: boolean;
  reflectionWeekKey?: string; // e.g. "2026-W22" — used as localStorage dismiss key
}

export function AuraDashboard({
  state = DEFAULT_AURA,
  displayName,
  avatarEmoji = "🌿",
  checkedInToday,
  nudgeMessage,
  todayEmotions,
  streakGreeting,
  lowStreak = 0,
  isReflectionDay = false,
  reflectionWeekKey = "",
}: AuraDashboardProps) {
  const visual = AURA_VISUAL[state];

  const dismissKey = `reflect-dismissed-${reflectionWeekKey}`;
  const [reflectionDismissed, setReflectionDismissed] = useState(true); // start hidden to avoid flash

  useEffect(() => {
    if (!isReflectionDay) return;
    setReflectionDismissed(localStorage.getItem(dismissKey) === "1");
  }, [isReflectionDay, dismissKey]);

  const dismissReflection = () => {
    localStorage.setItem(dismissKey, "1");
    setReflectionDismissed(true);
  };

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center px-5 py-12 pb-32 gap-8 transition-all duration-700"
      style={{
        background: `linear-gradient(135deg, ${visual.gradientFrom} 0%, ${visual.gradientTo} 100%)`,
      }}
    >
      {/* Settings shortcut — top right */}
      <a
        href="/settings"
        className="fixed top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium z-10 transition-opacity hover:opacity-80"
        style={{
          background: "rgba(255,255,255,0.55)",
          border: "1.5px solid rgba(255,255,255,0.6)",
          backdropFilter: "blur(8px)",
          color: visual.textAccent,
        }}
        aria-label="Settings"
      >
        <span className="text-base leading-none">{avatarEmoji}</span>
        <span className="opacity-70">{displayName}</span>
      </a>

      {/* Orb */}
      <div className="animate-fade-up" style={{ animationDelay: "0ms" }}>
        <AuraOrb state={state} size="xl" />
      </div>

      {/* Greeting */}
      <div className="animate-fade-up" style={{ animationDelay: "80ms" }}>
        <AuraMessage
          state={state}
          displayName={displayName}
          streakGreeting={streakGreeting}
          lowStreak={lowStreak}
        />
      </div>

      {/* Nudge */}
      <div className="w-full max-w-sm animate-fade-up" style={{ animationDelay: "160ms" }}>
        <GentleNudge state={state} message={nudgeMessage} />
      </div>

      {/* Crisis resources — shown when today's mood is misty */}
      {state === "misty" && (
        <div className="w-full max-w-sm animate-fade-up" style={{ animationDelay: "240ms" }}>
          <CrisisResources />
        </div>
      )}

      {/* Breathe link — shown on cloudy or misty */}
      {(state === "cloudy" || state === "misty") && (
        <div className="animate-fade-up" style={{ animationDelay: "280ms" }}>
          <a
            href="/breathe"
            className="inline-flex items-center gap-2 rounded-comfy px-6 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 active:scale-95"
            style={{
              background: "rgba(255,255,255,0.7)",
              color: "#6366f1",
              border: "1.5px solid rgba(99,102,241,0.25)",
            }}
          >
            🌬️ Take a breath
          </a>
        </div>
      )}

      {/* Weekly reflection nudge — Sundays only, dismissible */}
      {isReflectionDay && !reflectionDismissed && (
        <div className="w-full max-w-sm animate-fade-up" style={{ animationDelay: "320ms" }}>
          <div
            className="rounded-comfy px-5 py-4 flex items-start gap-3"
            style={{
              background: "rgba(255,255,255,0.6)",
              border: "1.5px solid rgba(167,139,250,0.3)",
              backdropFilter: "blur(10px)",
            }}
          >
            <span className="text-xl mt-0.5">🌿</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-600 mb-0.5">End of week</p>
              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                Take a few quiet minutes to look back at the week.
              </p>
              <a
                href="/reflect"
                className="inline-block px-4 py-2 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ background: "#7c3aed" }}
              >
                Weekly reflection →
              </a>
            </div>
            <button
              type="button"
              onClick={dismissReflection}
              aria-label="Dismiss"
              className="text-slate-300 hover:text-slate-400 transition-colors text-lg leading-none mt-0.5"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Daily Emotional Jar */}
      <div className="w-full max-w-sm animate-fade-up" style={{ animationDelay: "300ms" }}>
        <EmotionJar initialEntries={todayEmotions} />
      </div>

      {/* Check-in prompt — only shown if not yet checked in today */}
      {!checkedInToday && (
        <div className="animate-fade-up" style={{ animationDelay: "240ms" }}>
          <a
            href="/checkin"
            className="inline-flex items-center gap-2 rounded-comfy px-7 py-4 text-base font-semibold shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-95"
            style={{
              background: visual.orbColor,
              color: "#fff",
              minHeight: "48px",
              boxShadow: `0 2px 12px 0 ${visual.orbColor}55`,
            }}
          >
            How are you feeling?
          </a>
        </div>
      )}
    </div>
  );
}
