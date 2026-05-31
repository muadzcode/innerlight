import type { AuraState } from "@/types";
import { AURA_VISUAL } from "@/lib/aura-config";

interface GentleNudgeProps {
  state: AuraState;
  message: string;
}

export function GentleNudge({ state, message }: GentleNudgeProps) {
  const visual = AURA_VISUAL[state];

  return (
    <div
      className="comfy-card px-6 py-5 text-center animate-float-in"
      role="status"
      aria-live="polite"
      aria-label="Gentle message"
    >
      <p
        className="text-base leading-relaxed text-balance"
        style={{ color: visual.textAccent }}
      >
        &ldquo;{message}&rdquo;
      </p>
    </div>
  );
}
