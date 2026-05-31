// ─── Guided Expression Prompts ───────────────────────────────────────────────
// Rules for writing prompts:
//   ✓ Sentence-starter format — users complete it, not respond to a question
//   ✓ Specific and concrete — avoids the blank-page paralysis of open questions
//   ✓ Low-energy — no prompts requiring reflection on "wins" or "goals"
//   ✓ Non-clinical — no "symptoms", "episodes", or evaluative language
//   ✗ Never: "What did you accomplish today?"
//   ✗ Never: "Describe your mood on a scale of..."

export interface Prompt {
  id: string;
  text: string;           // The sentence starter shown to the user
  placeholder: string;    // Ghost text in the input
  category: "heavy" | "notice" | "body" | "need" | "release" | "gentle";
}

export const PROMPTS: Prompt[] = [
  // ── Heavy ────────────────────────────────────────────────────────────────
  {
    id: "heavy-1",
    text: "One thing that felt heavy today was",
    placeholder: "…whatever came to mind first",
    category: "heavy",
  },
  {
    id: "heavy-2",
    text: "Something I've been carrying that I haven't said out loud is",
    placeholder: "…it's okay to say it here",
    category: "heavy",
  },
  {
    id: "heavy-3",
    text: "The hardest part of today was",
    placeholder: "…no need to explain why",
    category: "heavy",
  },

  // ── Gentle Notice ────────────────────────────────────────────────────────
  {
    id: "notice-1",
    text: "A small thing I noticed today was",
    placeholder: "…could be anything at all",
    category: "notice",
  },
  {
    id: "notice-2",
    text: "Something that caught my attention, even briefly, was",
    placeholder: "…even something tiny",
    category: "notice",
  },

  // ── Body ─────────────────────────────────────────────────────────────────
  {
    id: "body-1",
    text: "Right now, my body feels",
    placeholder: "…tired, tense, heavy, restless…",
    category: "body",
  },
  {
    id: "body-2",
    text: "The tension I'm holding right now is in",
    placeholder: "…my chest, shoulders, jaw, stomach…",
    category: "body",
  },

  // ── Need ─────────────────────────────────────────────────────────────────
  {
    id: "need-1",
    text: "What I really need right now is",
    placeholder: "…even if it feels impossible",
    category: "need",
  },
  {
    id: "need-2",
    text: "I wish someone understood that",
    placeholder: "…you don't have to explain yourself here",
    category: "need",
  },
  {
    id: "need-3",
    text: "Something I needed today but didn't get was",
    placeholder: "…rest, kindness, quiet, space…",
    category: "need",
  },

  // ── Release ──────────────────────────────────────────────────────────────
  {
    id: "release-1",
    text: "I'm holding onto",
    placeholder: "…let it out here",
    category: "release",
  },
  {
    id: "release-2",
    text: "Something I want to stop thinking about is",
    placeholder: "…write it down and let it go",
    category: "release",
  },

  // ── Gentle ───────────────────────────────────────────────────────────────
  {
    id: "gentle-1",
    text: "One thing that exists right now that isn't bad is",
    placeholder: "…a sound, a temperature, a texture…",
    category: "gentle",
  },
  {
    id: "gentle-2",
    text: "If I could say anything right now without being judged, it would be",
    placeholder: "…no judgment here",
    category: "gentle",
  },
];

// The three prompts shown on first load — chosen to cover heavy → body → release
export const DEFAULT_PROMPT_IDS = ["heavy-1", "body-1", "release-1"];

export function getDefaultPrompts(): Prompt[] {
  return DEFAULT_PROMPT_IDS.map(
    (id) => PROMPTS.find((p) => p.id === id)!
  );
}

export function getRandomPrompts(count = 3): Prompt[] {
  const shuffled = [...PROMPTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
