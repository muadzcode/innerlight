"use client";

/**
 * ReleaseAnimation
 * ─────────────────────────────────────────────────────────────────────────────
 * The "Unburden" visual. Takes the user's text and animates each word
 * floating upward with a staggered, organic drift — like smoke dispersing
 * or dandelion seeds releasing in the wind.
 *
 * Flow:
 *   1. Text splits into individual word spans
 *   2. Each word animates: drift up, fade out, slight horizontal sway
 *   3. A soft confirmation message fades in once all words are gone
 *   4. onComplete fires after the confirmation, triggering DB write + state reset
 *
 * Design decisions:
 *   • Words leave at slightly random x offsets (seeded per word) for organic feel
 *   • Duration is intentionally slow (1.2s/word) — this is a ritual, not a flash
 *   • No harsh transitions — ease curves are all "easeOut"
 *   • The confirmation copy is validating, not celebratory
 *   • Uses opacity + scale instead of filter:blur — both are GPU-composited
 *     and don't cause repaints on low-end devices
 *   • prefers-reduced-motion: skips stagger, goes straight to confirmation
 */

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

interface ReleaseAnimationProps {
  text: string;
  onComplete: () => void;
}

// Deterministic "random" offset per word using index as seed
// Avoids layout thrash from Math.random() on re-render
function seedOffset(index: number, range: number): number {
  return ((index * 2654435761) % (range * 2)) - range;
}

const CONFIRMATION_LINES = [
  "Released.",
  "It's out of you now.",
  "You don't have to hold that anymore.",
];

export function ReleaseAnimation({ text, onComplete }: ReleaseAnimationProps) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const [phase, setPhase] = useState<"releasing" | "confirming" | "done">("releasing");
  const prefersReduced = useReducedMotion();

  // After all words have animated out, show confirmation, then call onComplete
  useEffect(() => {
    // prefers-reduced-motion: skip word animation entirely — go straight to confirming
    if (prefersReduced) {
      const t1 = setTimeout(() => setPhase("confirming"), 100);
      const t2 = setTimeout(() => { setPhase("done"); onComplete(); }, 2400);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }

    // Words animate with stagger: 0.06s apart, each 1.2s
    // Last word finishes at: (words.length - 1) * 0.06 + 1.2 seconds
    const wordDuration = (words.length - 1) * 0.06 + 1.2;
    const confirmDelay = wordDuration * 1000 + 100; // +100ms buffer

    const t1 = setTimeout(() => setPhase("confirming"), confirmDelay);
    const t2 = setTimeout(() => {
      setPhase("done");
      onComplete();
    }, confirmDelay + 2200); // confirmation visible for 2.2s

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [words.length, onComplete]);

  return (
    <div
      className="flex min-h-[160px] flex-col items-center justify-center px-4"
      role="status"
      aria-live="assertive"
      aria-label="Releasing your thought"
    >
      <AnimatePresence>
        {phase === "releasing" && (
          <div
            className="flex flex-wrap justify-center gap-x-2 gap-y-1"
            aria-hidden="true"
          >
            {words.map((word, i) => (
              <motion.span
                key={`${word}-${i}`}
                // opacity + scale are GPU-composited — no repaints on low-end devices.
                // filter:blur was removed; visual softness is achieved via opacity curve.
                initial={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                animate={{
                  opacity: 0,
                  y: -120 - Math.abs(seedOffset(i, 40)),
                  x: seedOffset(i, 28),
                  scale: 0.72,
                }}
                transition={{
                  delay: i * 0.06,
                  duration: 1.2,
                  ease: "easeOut",
                }}
                className="text-base leading-relaxed"
                style={{ color: "#c4b5e8", display: "inline-block" }}
              >
                {word}
              </motion.span>
            ))}
          </div>
        )}

        {phase === "confirming" && (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center space-y-2"
          >
            <motion.p
              className="text-2xl font-semibold"
              style={{ color: "#5eead4" }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              {CONFIRMATION_LINES[0]}
            </motion.p>
            <motion.p
              className="text-sm"
              style={{ color: "rgba(196,181,232,0.7)" }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              {CONFIRMATION_LINES[1]}
            </motion.p>
            <motion.p
              className="text-xs"
              style={{ color: "rgba(255,255,255,0.3)" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              {CONFIRMATION_LINES[2]}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
