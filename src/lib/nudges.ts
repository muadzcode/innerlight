import type { Nudge, AuraState } from "@/types";

// ─── Gentle Nudge Library ─────────────────────────────────────────────────────
// Messages are warm, validating, and low-pressure.
// Rules for writing new messages:
//   ✓ Short — max 12 words
//   ✓ Non-prescriptive — no "you should" or "try to"
//   ✓ Not toxic positivity — acknowledge difficulty for cloudy/misty
//   ✗ Never: "cheer up", "it could be worse", "stay positive"
//   ✗ Never: clinical language or diagnostic framing

const NUDGES: Nudge[] = [
  // ── Any state ───────────────────────────────────────────────────────────
  { state: "any", message: "It's okay to just exist today." },
  { state: "any", message: "You showed up. That's something." },
  { state: "any", message: "Small moments count too." },
  { state: "any", message: "Rest is productive. Always." },
  { state: "any", message: "Your worth isn't measured by output." },
  { state: "any", message: "You're allowed to take it slow." },
  { state: "any", message: "One breath at a time is fine." },
  { state: "any", message: "Today doesn't have to look like yesterday." },

  // ── Radiant ─────────────────────────────────────────────────────────────
  { state: "radiant", message: "Something is glowing in you today." },
  { state: "radiant", message: "Notice this moment. You earned it." },
  { state: "radiant", message: "Good days are worth celebrating, quietly." },
  { state: "radiant", message: "You get to feel good today." },

  // ── Calm ────────────────────────────────────────────────────────────────
  { state: "calm", message: "Steady and here. That's enough." },
  { state: "calm", message: "A manageable day is a good day." },
  { state: "calm", message: "Even quiet days have their own warmth." },
  { state: "calm", message: "You're moving through it gently." },

  // ── Neutral ─────────────────────────────────────────────────────────────
  { state: "neutral", message: "Okay is a valid place to be." },
  { state: "neutral", message: "Middle ground is still ground." },
  { state: "neutral", message: "Not every day needs to sparkle." },
  { state: "neutral", message: "Getting through it counts." },

  // ── Cloudy ──────────────────────────────────────────────────────────────
  { state: "cloudy", message: "Low days are hard. You're still here." },
  { state: "cloudy", message: "Heavy days happen. You don't have to push." },
  { state: "cloudy", message: "It's okay to need more rest right now." },
  { state: "cloudy", message: "Even moving slowly is moving." },
  { state: "cloudy", message: "You don't have to explain feeling this way." },

  // ── Misty ───────────────────────────────────────────────────────────────
  { state: "misty", message: "You're still here. That matters." },
  { state: "misty", message: "Hard days pass, even when they don't feel like it." },
  { state: "misty", message: "You don't have to do anything right now." },
  { state: "misty", message: "It's okay to ask for help today." },
  { state: "misty", message: "One hour at a time is enough." },
  { state: "misty", message: "You reached out to check in. That's brave." },
];

// ─── Streak-aware messages ────────────────────────────────────────────────────
// Shown when user has 3+ consecutive low (cloudy/misty) days.
// Tone: present, honest, warm — not alarming, not dismissive.

interface StreakMessage {
  minDays: number;
  greeting: string;  // Replaces the orb headline
  nudge: string;     // Replaces the random nudge quote
}

const STREAK_MESSAGES: StreakMessage[] = [
  {
    minDays: 7,
    greeting: "You've been carrying a lot.",
    nudge: "Seven heavy days. You're still showing up — that's not nothing.",
  },
  {
    minDays: 5,
    greeting: "A long stretch of hard days.",
    nudge: "Five days in a row is a lot to hold. Rest without needing a reason.",
  },
  {
    minDays: 3,
    greeting: "It's been a hard stretch.",
    nudge: "A few hard days in a row. You don't have to be okay right now.",
  },
];

export function getStreakMessage(streak: number): StreakMessage | null {
  if (streak < 3) return null;
  // Find highest threshold that applies
  return (
    STREAK_MESSAGES.find((m) => streak >= m.minDays) ?? null
  );
}

// ─── Selector ─────────────────────────────────────────────────────────────────

export function getNudge(state: AuraState): Nudge {
  const pool = NUDGES.filter(
    (n) => n.state === state || n.state === "any"
  );
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getNudges(state: AuraState, count = 3): Nudge[] {
  const pool = NUDGES.filter(
    (n) => n.state === state || n.state === "any"
  );
  // Fisher-Yates shuffle, take first `count`
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
