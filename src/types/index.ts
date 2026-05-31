// ─── Mood / Aura ─────────────────────────────────────────────────────────────

export type AuraState = "radiant" | "calm" | "neutral" | "cloudy" | "misty";

export interface MoodOption {
  state: AuraState;
  emoji: string;
  label: string;          // Short label on the picker button
  description: string;    // Longer description shown on hover/focus
}

// ─── Database row types (mirrors Supabase schema) ────────────────────────────

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_emoji: string;
  created_at: string;
  updated_at: string;
}

export interface MoodLog {
  id: string;
  user_id: string;
  mood: AuraState;
  label: string;
  emoji: string;
  note: string | null;
  created_at: string;
}

export interface DailyGoal {
  id: string;
  user_id: string;
  title: string;
  is_gentle: boolean;
  date: string;
  completed_at: string | null;
  created_at: string;
}

// ─── Nudge ───────────────────────────────────────────────────────────────────

export interface Nudge {
  message: string;
  state: AuraState | "any";
}
