"use client";

import { useState, useRef, useCallback, useEffect } from "react";

export type VoiceState = "idle" | "listening" | "processing" | "error" | "unsupported";

interface UseVoiceInputOptions {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError?: (msg: string) => void;
  continuous?: boolean;
  lang?: string;
}

interface UseVoiceInputReturn {
  state: VoiceState;
  isListening: boolean;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  interimTranscript: string;
}

// SpeechRecognition is not in all TS DOM lib versions — define it locally.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySpeechRecognition = any;

declare global {
  interface Window {
    SpeechRecognition: AnySpeechRecognition;
    webkitSpeechRecognition: AnySpeechRecognition;
  }
}

export function useVoiceInput({
  onTranscript,
  onError,
  continuous = true,
  lang = "en-US",
}: UseVoiceInputOptions): UseVoiceInputReturn {
  const [state, setState]                     = useState<VoiceState>("idle");
  const [interimTranscript, setInterim]       = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef                        = useRef<any>(null);
  const isSupported                           = typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) {
      setState("unsupported");
      onError?.("Voice input isn't supported in this browser.");
      return;
    }
    if (state === "listening") return;

    const SpeechRecognitionClass =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;

    const recognition = new SpeechRecognitionClass();
    recognition.lang = lang;
    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setState("listening");
      setInterim("");
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          onTranscript(result[0].transcript, true);
        } else {
          interim += result[0].transcript;
        }
      }
      setInterim(interim);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      // "no-speech" is expected silence — not an error worth surfacing
      if (event.error === "no-speech") {
        setState("idle");
        return;
      }
      if (event.error === "not-allowed") {
        // Persist denial so we don't silently fail on the next session.
        // The VoiceInput component reads this key on mount.
        try {
          localStorage.setItem("aura_mic_denied", "1");
        } catch { /* localStorage unavailable in some private browsing modes */ }
        setState("error");
        onError?.("Microphone permission was denied. Enable it in your browser settings.");
        return;
      }
      setState("error");
      onError?.("Something went wrong with voice input.");
    };

    recognition.onend = () => {
      setInterim("");
      // Only go back to idle if we weren't manually stopped
      setState((prev) => (prev === "listening" ? "idle" : prev));
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isSupported, state, lang, continuous, onTranscript, onError]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setState("idle");
    setInterim("");
  }, []);

  return {
    state,
    isListening: state === "listening",
    isSupported,
    startListening,
    stopListening,
    interimTranscript,
  };
}
