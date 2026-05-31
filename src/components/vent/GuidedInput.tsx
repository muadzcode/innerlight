"use client";

/**
 * GuidedInput
 * ─────────────────────────────────────────────────────────────────────────────
 * The core expression component. Shows a sentence-starter prompt and a
 * text area for completion. Cycles through prompts with a gentle fade.
 *
 * Features:
 *   • 3 prompts cycled with left/right nav or auto-advance on skip
 *   • Prompt text fades out/in on change via Framer Motion
 *   • Tracks whether input came from typing, voice, or both
 *   • Exposes current text + prompt to parent (ThoughtVent)
 */

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VoiceInput } from "./VoiceInput";
import { getDefaultPrompts, getRandomPrompts, type Prompt } from "@/lib/prompts";

interface GuidedInputProps {
  onChange: (text: string, prompt: Prompt, inputMethod: "typed" | "voice" | "mixed") => void;
  disabled?: boolean;
}

export function GuidedInput({ onChange, disabled }: GuidedInputProps) {
  const [prompts, setPrompts]           = useState<Prompt[]>(getDefaultPrompts);
  const [promptIndex, setPromptIndex]   = useState(0);
  const [text, setText]                 = useState("");
  const [promptDir, setPromptDir]       = useState<1 | -1>(1); // animation direction
  const inputMethodRef                  = useRef<"typed" | "voice" | "mixed">("typed");
  const textareaRef                     = useRef<HTMLTextAreaElement>(null);

  const currentPrompt = prompts[promptIndex];

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${ta.scrollHeight}px`;
  }, [text]);

  // Notify parent on every change
  useEffect(() => {
    onChange(text, currentPrompt, inputMethodRef.current);
  }, [text, currentPrompt, onChange]);

  function goTo(index: number, dir: 1 | -1) {
    setPromptDir(dir);
    setPromptIndex(index);
    setText("");
    inputMethodRef.current = "typed";
    textareaRef.current?.focus();
  }

  function handlePrev() {
    goTo((promptIndex - 1 + prompts.length) % prompts.length, -1);
  }

  function handleNext() {
    goTo((promptIndex + 1) % prompts.length, 1);
  }

  function handleShuffle() {
    const fresh = getRandomPrompts(3);
    setPrompts(fresh);
    setPromptDir(1);
    setPromptIndex(0);
    setText("");
    inputMethodRef.current = "typed";
    textareaRef.current?.focus();
  }

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setText(val);
    if (inputMethodRef.current === "voice" && val) {
      inputMethodRef.current = "mixed";
    } else if (inputMethodRef.current === "typed") {
      inputMethodRef.current = "typed";
    }
  }

  const handleVoiceTranscript = useCallback((transcript: string) => {
    setText((prev) => {
      const next = prev + transcript;
      inputMethodRef.current =
        prev.trim() ? "mixed" : "voice";
      return next;
    });
  }, []);

  return (
    <div className="space-y-4">
      {/* ── Prompt carousel ────────────────────────────────────────────── */}
      <div
        className="relative overflow-hidden rounded-2xl px-6 pt-5 pb-4"
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          minHeight: 90,
        }}
      >
        <AnimatePresence mode="wait" custom={promptDir}>
          <motion.div
            key={currentPrompt.id}
            custom={promptDir}
            initial={{ opacity: 0, x: promptDir * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: promptDir * -24 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-widest mb-2"
              style={{ color: "rgba(94,234,212,0.5)" }}
            >
              Complete this thought
            </p>
            <p
              className="text-lg font-medium leading-snug"
              style={{ color: "#e2d9f3" }}
            >
              {currentPrompt.text}&hellip;
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Prompt navigation */}
        <div className="absolute right-3 top-3 flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous prompt"
            className="rounded-lg p-1 transition-colors hover:bg-white/10"
            style={{ color: "rgba(255,255,255,0.3)", minHeight: "unset", minWidth: "unset" }}
          >
            <ChevronLeft size={16} />
          </button>
          {/* Dot indicators */}
          <div className="flex gap-1" aria-hidden="true">
            {prompts.map((_, i) => (
              <span
                key={i}
                className="rounded-full transition-all"
                style={{
                  width: i === promptIndex ? 14 : 5,
                  height: 5,
                  background: i === promptIndex
                    ? "rgba(94,234,212,0.7)"
                    : "rgba(255,255,255,0.15)",
                }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next prompt"
            className="rounded-lg p-1 transition-colors hover:bg-white/10"
            style={{ color: "rgba(255,255,255,0.3)", minHeight: "unset", minWidth: "unset" }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* ── Text area ──────────────────────────────────────────────────── */}
      <div
        className="relative rounded-2xl p-4"
        style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          disabled={disabled}
          placeholder={currentPrompt.placeholder}
          maxLength={2000}
          rows={4}
          aria-label={`Complete: ${currentPrompt.text}`}
          aria-multiline="true"
          className="w-full resize-none bg-transparent text-base leading-relaxed outline-none placeholder:italic"
          style={{
            color: "#e2d9f3",
            caretColor: "#5eead4",
            minHeight: 96,
            overflowY: "hidden",
          }}
        />

        {/* Char counter */}
        {text.length > 1500 && (
          <p
            className="text-right text-[10px] mt-1"
            style={{ color: "rgba(255,255,255,0.25)" }}
          >
            {2000 - text.length} chars left
          </p>
        )}
      </div>

      {/* ── Controls row ───────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-1">
        <VoiceInput
          onTranscript={handleVoiceTranscript}
          disabled={disabled}
        />

        <button
          type="button"
          onClick={handleShuffle}
          disabled={disabled}
          aria-label="Try different prompts"
          className="text-xs transition-colors hover:opacity-80 disabled:opacity-40"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          Try different prompts ↻
        </button>
      </div>
    </div>
  );
}
