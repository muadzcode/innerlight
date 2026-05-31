import { AURA_VISUAL } from "@/lib/aura-config";
import type { AuraState } from "@/types";

interface AuraMessageProps {
  state: AuraState;
  displayName?: string | null;
  streakGreeting?: string | null;
  lowStreak?: number;
}

export function AuraMessage({ state, displayName, streakGreeting, lowStreak = 0 }: AuraMessageProps) {
  const visual = AURA_VISUAL[state];
  const heading = streakGreeting ?? visual.greeting;

  return (
    <div className="text-center space-y-1 animate-fade-up">
      <p
        className="text-2xl font-semibold tracking-tight text-balance"
        style={{ color: visual.textAccent }}
      >
        {heading}
        {!streakGreeting && displayName && (
          <span className="opacity-70">, {displayName}</span>
        )}
      </p>
      {/* Streak context — shown only on a streak, below the heading */}
      {lowStreak >= 3 && (
        <p className="text-sm opacity-60" style={{ color: visual.textAccent }}>
          {lowStreak} days in a row
          {displayName ? `, ${displayName}` : ""}. That's a lot to carry.
        </p>
      )}
    </div>
  );
}
