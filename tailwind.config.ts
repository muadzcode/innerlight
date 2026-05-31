import type { Config } from "tailwindcss";

// ─── Aura Palette ─────────────────────────────────────────────────────────────
// Every color decision maps to a mood state, not a generic brand color.
// No harsh reds exist anywhere in this palette.
//
// State → Gradient direction: bg-gradient-to-br from-[start] to-[end]
//   radiant  warm peach  → soft gold
//   calm     soft teal   → sky blue
//   neutral  soft lavender → lilac   (DEFAULT)
//   cloudy   muted slate-blue → periwinkle
//   misty    cool grey   → soft navy

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        // ── Aura: Radiant (wonderful) ──────────────────────────────────────
        radiant: {
          50:  "#fff8f0",
          100: "#fdecd6",
          200: "#fad4a8",
          300: "#f7b87a",   // orb glow
          400: "#f4995a",
          500: "#ef7c3e",   // primary accent
          600: "#d4612a",
        },
        // ── Aura: Calm (good) ──────────────────────────────────────────────
        calm: {
          50:  "#f0faf8",
          100: "#d6f3ed",
          200: "#a8e5d8",
          300: "#6dd0be",   // orb glow
          400: "#3bb8a5",
          500: "#1e9e8c",   // primary accent
          600: "#157a6c",
        },
        // ── Aura: Neutral (okay) — DEFAULT ────────────────────────────────
        neutral: {
          50:  "#f5f3ff",
          100: "#ede8fe",
          200: "#dbd1fd",
          300: "#c3b5fb",   // orb glow
          400: "#a78bfa",
          500: "#8b69f0",   // primary accent
          600: "#7150d8",
        },
        // ── Aura: Cloudy (low) ────────────────────────────────────────────
        cloudy: {
          50:  "#f1f4f9",
          100: "#dde5f0",
          200: "#b8cae2",
          300: "#8faed2",   // orb glow
          400: "#6892c1",
          500: "#4a76aa",   // primary accent
          600: "#385c86",
        },
        // ── Aura: Misty (very low) ────────────────────────────────────────
        misty: {
          50:  "#f3f4f7",
          100: "#e4e7ef",
          200: "#c8cedf",
          300: "#a9b3cb",   // orb glow
          400: "#8a96b7",
          500: "#6e7da3",   // primary accent
          600: "#556188",
        },
        // ── Surfaces & Text ───────────────────────────────────────────────
        surface: {
          DEFAULT: "#fafafa",
          soft:    "#f4f4f8",
          card:    "#ffffff",
        },
      },

      fontFamily: {
        sans: [
          "ui-rounded",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },

      borderRadius: {
        comfy: "1.25rem",   // ComfyButton default
        orb:   "9999px",
      },

      // Minimum 48px tap targets across the board
      minHeight: { tap: "48px" },
      minWidth:  { tap: "48px" },

      keyframes: {
        // Aura orb breathe
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.85" },
          "50%":       { transform: "scale(1.06)", opacity: "1" },
        },
        // Aura orb shimmer
        shimmer: {
          "0%":   { backgroundPosition: "0% 50%" },
          "50%":  { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        // Gentle page fade-in
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        // Nudge message float
        floatIn: {
          "0%":   { opacity: "0", transform: "translateY(6px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        // ComfyButton press
        softPress: {
          "0%, 100%": { transform: "scale(1)" },
          "50%":       { transform: "scale(0.96)" },
        },
      },
      animation: {
        breathe:    "breathe 4s ease-in-out infinite",
        shimmer:    "shimmer 6s ease infinite",
        "fade-up":  "fadeUp 0.35s ease-out both",
        "float-in": "floatIn 0.4s ease-out both",
        "soft-press": "softPress 0.15s ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
