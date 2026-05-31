import type { AuraState, MoodOption } from "@/types";

// ─── Mood picker options ──────────────────────────────────────────────────────
// Presented to the user in the check-in flow. No numbers (1–10).
// Descriptions are warm and non-clinical.

export const MOOD_OPTIONS: MoodOption[] = [
  {
    state: "radiant",
    emoji: "✨",
    label: "Wonderful",
    description: "I'm feeling really good today",
  },
  {
    state: "calm",
    emoji: "🌿",
    label: "Pretty good",
    description: "Things feel manageable",
  },
  {
    state: "neutral",
    emoji: "☁️",
    label: "Just okay",
    description: "Getting through the day",
  },
  {
    state: "cloudy",
    emoji: "🌧️",
    label: "A bit low",
    description: "Feeling heavy, low energy",
  },
  {
    state: "misty",
    emoji: "🌑",
    label: "Really struggling",
    description: "It's a hard one today",
  },
];

// ─── Aura visual config ───────────────────────────────────────────────────────
// Each state maps to: gradient colors, orb glow, text color, and a gentle
// greeting line shown above the orb.

export interface AuraVisual {
  gradientFrom: string;   // Tailwind gradient start (CSS var fallback)
  gradientTo:   string;   // Tailwind gradient end
  orbColor:     string;   // Orb fill color (hex)
  orbGlow:      string;   // Box shadow glow
  textAccent:   string;   // Accent text color
  greeting:     string;   // Short greeting shown on dashboard
  bgClass:      string;   // Full Tailwind bg gradient class
}

export const AURA_VISUAL: Record<AuraState, AuraVisual> = {
  radiant: {
    gradientFrom: "#fff8f0",
    gradientTo:   "#fdecd6",
    orbColor:     "#f7b87a",
    orbGlow:      "0 0 60px 20px rgba(247,184,122,0.45)",
    textAccent:   "#d4612a",
    greeting:     "You're shining today",
    bgClass:      "bg-gradient-to-br from-[#fff8f0] to-[#fdecd6]",
  },
  calm: {
    gradientFrom: "#f0faf8",
    gradientTo:   "#d6f3ed",
    orbColor:     "#6dd0be",
    orbGlow:      "0 0 60px 20px rgba(109,208,190,0.40)",
    textAccent:   "#157a6c",
    greeting:     "There's a quiet calm here",
    bgClass:      "bg-gradient-to-br from-[#f0faf8] to-[#d6f3ed]",
  },
  neutral: {
    gradientFrom: "#f5f3ff",
    gradientTo:   "#ede8fe",
    orbColor:     "#c3b5fb",
    orbGlow:      "0 0 60px 20px rgba(195,181,251,0.40)",
    textAccent:   "#7150d8",
    greeting:     "Just being here is enough",
    bgClass:      "bg-gradient-to-br from-[#f5f3ff] to-[#ede8fe]",
  },
  cloudy: {
    gradientFrom: "#f1f4f9",
    gradientTo:   "#dde5f0",
    orbColor:     "#8faed2",
    orbGlow:      "0 0 60px 20px rgba(143,174,210,0.35)",
    textAccent:   "#385c86",
    greeting:     "It's okay to feel low",
    bgClass:      "bg-gradient-to-br from-[#f1f4f9] to-[#dde5f0]",
  },
  misty: {
    gradientFrom: "#f3f4f7",
    gradientTo:   "#e4e7ef",
    orbColor:     "#a9b3cb",
    orbGlow:      "0 0 60px 20px rgba(169,179,203,0.30)",
    textAccent:   "#556188",
    greeting:     "You're still here. That matters.",
    bgClass:      "bg-gradient-to-br from-[#f3f4f7] to-[#e4e7ef]",
  },
};

export const DEFAULT_AURA: AuraState = "neutral";
