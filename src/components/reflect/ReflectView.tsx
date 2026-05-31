"use client";

import { useState } from "react";

const PROMPTS = [
  {
    number: 1,
    question: "What's one moment from this week you're glad happened — however small?",
    placeholder: "It doesn't have to be big. A good cup of tea counts.",
  },
  {
    number: 2,
    question: "What felt heavy or hard this week?",
    placeholder: "You don't have to fix it. Just name it.",
  },
  {
    number: 3,
    question: "What's one small thing you'd like to give yourself in the week ahead?",
    placeholder: "Rest, patience, a walk, a conversation — anything.",
  },
];

export function ReflectView() {
  const [step, setStep]       = useState(0); // 0-2 = prompts, 3 = done
  const [answers, setAnswers] = useState(["", "", ""]);

  const isLastStep = step === PROMPTS.length - 1;
  const isDone     = step === PROMPTS.length;

  const handleNext = () => setStep((s) => s + 1);

  const handleChange = (value: string) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = value;
      return next;
    });
  };

  const handleRestart = () => {
    setStep(0);
    setAnswers(["", "", ""]);
  };

  return (
    <div
      className="min-h-dvh flex flex-col px-5 pt-10 pb-32"
      style={{ background: "linear-gradient(135deg, #fdf4ff 0%, #ede8fe 100%)" }}
    >
      {/* Header */}
      <div className="mb-8">
        <a href="/dashboard" className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
          ← Back
        </a>
        <h1 className="text-2xl font-bold text-slate-700 mt-3">Weekly reflection</h1>
        <p className="text-sm text-slate-400 mt-0.5">A few quiet minutes to look back.</p>
      </div>

      {!isDone ? (
        <div className="flex flex-col gap-6 max-w-md w-full mx-auto">

          {/* Step dots */}
          <div className="flex gap-2 justify-center">
            {PROMPTS.map((_, i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full transition-colors duration-300"
                style={{ background: i <= step ? "#a78bfa" : "rgba(203,213,225,0.6)" }}
              />
            ))}
          </div>

          {/* Question card */}
          <div
            className="rounded-comfy px-5 py-5 space-y-4"
            style={{ background: "rgba(255,255,255,0.75)", border: "1.5px solid rgba(203,213,225,0.4)" }}
          >
            <p className="text-xs font-semibold text-violet-400 uppercase tracking-wide">
              {step + 1} of {PROMPTS.length}
            </p>
            <p className="text-base font-semibold text-slate-700 leading-snug">
              {PROMPTS[step].question}
            </p>
            <textarea
              value={answers[step]}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={PROMPTS[step].placeholder}
              maxLength={500}
              rows={4}
              className="w-full rounded-xl px-4 py-3 text-sm text-slate-700 bg-white/80 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-300 placeholder:text-slate-400 resize-none leading-relaxed"
            />
            <p className="text-xs text-slate-300 text-right">{answers[step].length}/500</p>
          </div>

          {/* Privacy note */}
          <p className="text-xs text-slate-400 text-center">
            Your words stay here — nothing is saved to the server.
          </p>

          {/* Next / Done button */}
          <button
            type="button"
            onClick={handleNext}
            className="w-full py-3 rounded-comfy text-sm font-semibold text-white transition-opacity"
            style={{ background: "#7c3aed" }}
          >
            {isLastStep ? "Finish" : "Next →"}
          </button>

          {/* Skip */}
          <button
            type="button"
            onClick={handleNext}
            className="text-xs text-slate-400 hover:text-slate-500 transition-colors text-center"
          >
            Skip this one
          </button>
        </div>
      ) : (
        /* Done screen */
        <div className="flex flex-col items-center gap-6 text-center max-w-xs mx-auto">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-3xl"
            style={{
              background: "radial-gradient(circle at 35% 35%, #c4b5fdcc, #a78bfa66)",
              boxShadow: "0 0 30px 8px #a78bfa33",
            }}
          >
            🌿
          </div>
          <p className="text-base font-semibold text-slate-600">That&apos;s the week.</p>
          <p className="text-sm text-slate-400 leading-relaxed">
            Naming things — even quietly to yourself — is its own kind of care. You showed up for yourself today.
          </p>
          <div className="flex gap-3 w-full">
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 py-2.5 rounded-comfy text-sm font-semibold text-slate-500 bg-white/70 border border-slate-200 hover:bg-white transition-colors"
            >
              Start over
            </button>
            <a
              href="/dashboard"
              className="flex-1 py-2.5 rounded-comfy text-sm font-semibold text-white text-center"
              style={{ background: "#7c3aed" }}
            >
              Back to Aura
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
