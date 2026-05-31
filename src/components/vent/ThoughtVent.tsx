"use client";

/**
 * ThoughtVent — Orchestrator
 * ─────────────────────────────────────────────────────────────────────────────
 * Manages the full Unburden interaction:
 *
 *   idle → composing → saving → releasing → done → idle
 *
 * The "Save silently" path records the burst without releasing.
 * The "Release" path saves then immediately triggers the animation,
 * which on complete calls releaseBurst() to nullify the content in DB.
 */

import { useState, useCallback, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GuidedInput } from "./GuidedInput";
import { ReleaseAnimation } from "./ReleaseAnimation";
import { saveThoughtBurst, releaseBurst } from "@/lib/actions/vent.actions";
import type { Prompt } from "@/lib/prompts";

type Phase = "composing" | "releasing" | "done" | "release_failed";

export function ThoughtVent() {
  const [phase, setPhase]       = useState<Phase>("composing");
  const [text, setText]         = useState("");
  const [currentPrompt, setCurrentPrompt] = useState<Prompt | null>(null);
  const [inputMethod, setInputMethod]     = useState<"typed" | "voice" | "mixed">("typed");
  const [savedId, setSavedId]   = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  const handleInputChange = useCallback(
    (t: string, prompt: Prompt, method: "typed" | "voice" | "mixed") => {
      setText(t);
      setCurrentPrompt(prompt);
      setInputMethod(method);
    },
    []
  );

  // Save → release (triggers animation which calls DB on complete)
  function handleRelease() {
    if (!text.trim() || !currentPrompt) return;
    startSaving(async () => {
      const { id } = await saveThoughtBurst({
        prompt:      currentPrompt.text,
        content:     text,
        inputMethod,
      });
      setSavedId(id);
      setPhase("releasing");
    });
  }

  // Save without releasing — keeps the content
  function handleKeep() {
    if (!text.trim() || !currentPrompt) return;
    startSaving(async () => {
      await saveThoughtBurst({
        prompt:      currentPrompt.text,
        content:     text,
        inputMethod,
      });
      setPhase("done");
    });
  }

  // Called when release animation finishes.
  // We await the DB nullification BEFORE transitioning to "done" so the user
  // never sees "Released." if the server action silently failed.
  const handleAnimationComplete = useCallback(async () => {
    if (savedId) {
      try {
        await releaseBurst(savedId);
        setPhase("done");
      } catch {
        // DB call failed — show a recovery state rather than lying to the user
        setPhase("release_failed");
      }
    } else {
      setPhase("done");
    }
  }, [savedId]);

  // Reset for another vent
  function handleReset() {
    setText("");
    setSavedId(null);
    setCurrentPrompt(null);
    setInputMethod("typed");
    setPhase("composing");
  }

  const canSubmit = text.trim().length > 0 && !isSaving;

  return (
    <div className="w-full max-w-lg mx-auto">
      <AnimatePresence mode="wait">
        {/* ── Composing ─────────────────────────────────────────────── */}
        {phase === "composing" && (
          <motion.div
            key="composing"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="space-y-5"
          >
            <GuidedInput onChange={handleInputChange} disabled={isSaving} />

            {/* Action row */}
            <div className="flex gap-3">
              {/* Release — the primary CTA */}
              <motion.button
                type="button"
                onClick={handleRelease}
                disabled={!canSubmit}
                whileTap={{ scale: 0.96 }}
                className="flex-1 rounded-2xl py-4 text-base font-semibold transition-all"
                style={{
                  background: canSubmit
                    ? "linear-gradient(135deg, #0f766e 0%, #0e7490 100%)"
                    : "rgba(255,255,255,0.05)",
                  color: canSubmit ? "#ccfbf1" : "rgba(255,255,255,0.2)",
                  boxShadow: canSubmit ? "0 0 24px rgba(20,184,166,0.2)" : "none",
                  cursor: canSubmit ? "pointer" : "not-allowed",
                  minHeight: 56,
                  border: "none",
                }}
                aria-label="Release this thought — it will be erased"
              >
                {isSaving ? "…" : "Release it ↑"}
              </motion.button>

              {/* Keep quietly */}
              <motion.button
                type="button"
                onClick={handleKeep}
                disabled={!canSubmit}
                whileTap={{ scale: 0.96 }}
                className="rounded-2xl px-5 py-4 text-sm transition-all"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  color: canSubmit ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.15)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  cursor: canSubmit ? "pointer" : "not-allowed",
                  minHeight: 56,
                }}
                aria-label="Save quietly without releasing"
                title="Save this thought without releasing it"
              >
                Keep quietly
              </motion.button>
            </div>

            <p
              className="text-center text-xs"
              style={{ color: "rgba(255,255,255,0.2)" }}
            >
              "Release" erases the words after sending them. "Keep quietly" saves them privately.
            </p>
          </motion.div>
        )}

        {/* ── Release animation ──────────────────────────────────────── */}
        {phase === "releasing" && (
          <motion.div
            key="releasing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ReleaseAnimation
              text={text}
              onComplete={handleAnimationComplete}
            />
          </motion.div>
        )}

        {/* ── Done ──────────────────────────────────────────────────── */}
        {phase === "done" && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex flex-col items-center gap-5 py-10 text-center"
          >
            <motion.p
              className="text-4xl"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
            >
              🌿
            </motion.p>
            <div className="space-y-1">
              <p className="text-lg font-medium" style={{ color: "#e2d9f3" }}>
                Take a breath.
              </p>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                That took courage.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-2xl px-8 py-3 text-sm transition-all hover:bg-white/10"
              style={{
                border: "1px solid rgba(255,255,255,0.12)",
                color: "rgba(255,255,255,0.5)",
                minHeight: 48,
              }}
            >
              Vent again
            </button>
          </motion.div>
        )}

        {/* ── Release failed ─────────────────────────────────────────── */}
        {phase === "release_failed" && (
          <motion.div
            key="release_failed"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center gap-5 py-10 text-center"
            role="alert"
          >
            <p className="text-4xl" aria-hidden="true">🌧️</p>
            <div className="space-y-2">
              <p className="text-base font-medium" style={{ color: "#e2d9f3" }}>
                Something went wrong releasing that.
              </p>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                Your words weren&apos;t erased yet. You can try again.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => savedId && handleAnimationComplete()}
                className="rounded-2xl px-6 py-3 text-sm font-medium transition-all"
                style={{
                  background: "rgba(20,184,166,0.15)",
                  border: "1px solid rgba(20,184,166,0.3)",
                  color: "#5eead4",
                  minHeight: 48,
                }}
              >
                Try releasing again
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-2xl px-6 py-3 text-sm transition-all hover:bg-white/5"
                style={{
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.4)",
                  minHeight: 48,
                }}
              >
                Start over
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
