"use client";

/**
 * AuraOrb (Fidget Edition)
 * ─────────────────────────────────────────────────────────────────────────────
 * The central visual metaphor of Innerlight. A breathing, glowing orb that
 * shifts color and glow intensity based on the current mood state.
 *
 * Interactive updates:
 * • Added Framer Motion for elastic, spring-based drag-and-release fidgeting.
 * • Core orb slightly scales up on hover and squishes down on click/grab.
 * • Retains pure CSS fallback animations for idle states.
 * • Respects prefers-reduced-motion (Framer Motion auto-disables animations if configured,
 * or you can pass standard conditional variants).
 */

import { AURA_VISUAL, DEFAULT_AURA } from "@/lib/aura-config";
import type { AuraState } from "@/types";
import { motion } from "framer-motion";

interface AuraOrbProps {
  state?: AuraState;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZES = {
  sm: { outer: 96, inner: 60 },
  md: { outer: 160, inner: 100 },
  lg: { outer: 220, inner: 140 },
  xl: { outer: 300, inner: 190 },
};

export function AuraOrb({ state = DEFAULT_AURA, size = "lg" }: AuraOrbProps) {
  const visual = AURA_VISUAL[state];
  const { outer, inner } = SIZES[size];

  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center select-none"
      style={{
        width: outer,
        height: outer,
      }}
    >
      {/* Outer glow ring — slow pulse (Stays anchored as a visual guide) */}
      <div
        className="absolute inset-0 rounded-orb aura-orb pointer-events-none"
        style={{
          background: `radial-gradient(circle at 40% 40%, ${visual.orbColor}55, ${visual.orbColor}11 70%)`,
          animation: "breathe 4s ease-in-out infinite",
        }}
      />

      {/* Interactive Core Orb */}
      <motion.div
        className="relative rounded-orb aura-orb cursor-grab active:cursor-grabbing z-10"
        drag
        // Elastic snap-back constraint
        dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
        dragElastic={0.6} // Higher number = farther pull distance
        dragTransition={{ bounceStiffness: 400, bounceDamping: 15 }} // Clean, springy return
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.92 }}
        style={{
          width: inner,
          height: inner,
          background: `radial-gradient(circle at 35% 35%, ${visual.orbColor}ee, ${visual.orbColor}88 60%, ${visual.orbColor}44)`,
          boxShadow: visual.orbGlow,
          animation: "breathe 4s ease-in-out infinite 0.5s, shimmer 6s ease infinite",
          backgroundSize: "200% 200%",
        }}
      >
        {/* Tiny specular highlight nested inside so it moves realistically with the orb */}
        <div
          className="absolute rounded-orb pointer-events-none"
          style={{
            width: inner * 0.25,
            height: inner * 0.25,
            top: "10%",
            left: "10%",
            background: "rgba(255,255,255,0.55)",
            filter: "blur(4px)",
          }}
        />
      </motion.div>
    </div>
  );
}