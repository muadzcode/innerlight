"use client";

/**
 * VoiceInput
 * ─────────────────────────────────────────────────────────────────────────────
 * A mic button that uses the Web Speech API to transcribe voice to text.
 *
 * States:
 *   idle        → mic icon, soft glow on hover
 *   listening   → pulsing ring + waveform bars animation, tap to stop
 *   error       → amber icon + short message, auto-clears after 3s
 *   unsupported → mic icon with line-through, tooltip on focus
 *
 * Accessibility:
 *   • aria-label changes with state
 *   • role="status" region announces interim transcript to screen readers
 *   • Keyboard: Space/Enter toggles, Escape stops
 */

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, AlertCircle } from "lucide-react";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { cn } from "@/lib/utils";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export function VoiceInput({ onTranscript, disabled, className }: VoiceInputProps) {
  // Check localStorage for a previously denied permission — avoids silently
  // showing the mic button as available when the user already blocked it.
  const [prevDenied, setPrevDenied] = useState(false);
  useEffect(() => {
    try {
      setPrevDenied(localStorage.getItem("aura_mic_denied") === "1");
    } catch { /* private browsing */ }
  }, []);

  const { state, isListening, isSupported, startListening, stopListening, interimTranscript } =
    useVoiceInput({
      onTranscript: (text, isFinal) => {
        if (isFinal) onTranscript(text + " ");
      },
    });

  // Escape key stops recording
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape" && isListening) stopListening();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isListening, stopListening]);

  function handleToggle() {
    if (isListening) stopListening();
    else startListening();
  }

  const isBrokenEnv = !isSupported || prevDenied;

  const label = !isSupported
    ? "Voice input not available in this browser (try Chrome or Edge)"
    : prevDenied
    ? "Microphone access was blocked — enable it in browser settings"
    : isListening
    ? "Stop recording (Escape)"
    : "Start voice input";

  // Show a plain text fallback explanation instead of a broken button
  if (!isSupported) {
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        <div className="flex items-center gap-2">
          <MicOff size={16} style={{ color: "rgba(255,255,255,0.2)" }} aria-hidden="true" />
          <span className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
            Voice not available
          </span>
        </div>
        <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.15)" }}>
          Use Chrome or Edge for voice input
        </span>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      {/* Main button */}
      <motion.button
        type="button"
        onClick={handleToggle}
        disabled={disabled || isBrokenEnv || state === "error"}
        aria-label={label}
        aria-pressed={isListening}
        whileTap={{ scale: 0.94 }}
        className="relative flex items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f1a2e]"
        style={{
          width:  56,
          height: 56,
          background: isListening
            ? "rgba(20, 184, 166, 0.18)"
            : "rgba(255,255,255,0.06)",
          border: `1.5px solid ${
            isListening   ? "rgba(20,184,166,0.6)"  :
            state === "error" || prevDenied ? "rgba(251,191,36,0.5)" :
            "rgba(255,255,255,0.12)"
          }`,
        }}
      >
        {/* Pulse ring when listening */}
        {isListening && (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ border: "2px solid rgba(20,184,166,0.4)" }}
            animate={{ scale: [1, 1.5, 1], opacity: [0.7, 0, 0.7] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
          />
        )}

        {/* Icon */}
        {state === "error" ? (
          <AlertCircle size={20} style={{ color: "#fbbf24" }} aria-hidden="true" />
        ) : !isSupported ? (
          <MicOff size={20} style={{ color: "rgba(255,255,255,0.25)" }} aria-hidden="true" />
        ) : (
          <Mic
            size={20}
            style={{ color: isListening ? "#14b8a6" : "rgba(255,255,255,0.5)" }}
            aria-hidden="true"
          />
        )}
      </motion.button>

      {/* Animated waveform bars — shown only while listening */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0.5 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0.5 }}
            className="flex items-end gap-[3px]"
            style={{ height: 20 }}
            aria-hidden="true"
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.span
                key={i}
                className="rounded-full"
                style={{
                  width: 3,
                  background: "rgba(20,184,166,0.7)",
                  originY: 1,
                }}
                animate={{ scaleY: [0.3, 1, 0.3] }}
                transition={{
                  duration: 0.8,
                  delay: i * 0.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                initial={{ height: 16 }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interim transcript hint */}
      {interimTranscript && (
        <p
          className="max-w-[200px] text-center text-xs italic"
          style={{ color: "rgba(20,184,166,0.7)" }}
          role="status"
          aria-live="polite"
        >
          {interimTranscript}
        </p>
      )}

      {/* Label */}
      <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>
        {isListening ? "Listening…" : "Voice"}
      </span>
    </div>
  );
}
