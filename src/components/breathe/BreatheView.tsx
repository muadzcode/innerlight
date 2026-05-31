"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ─── Exercise definitions ─────────────────────────────────────────────────────

type ScaleState = "expand" | "hold-full" | "contract" | "hold-empty";

interface Phase {
  label: string;
  duration: number; // seconds
  scale: ScaleState;
}

interface Exercise {
  id: string;
  name: string;
  description: string;
  type: "breathing" | "grounding";
  phases?: Phase[];
  steps?: string[];
}

const EXERCISES: Exercise[] = [
  {
    id: "box",
    name: "Box breathing",
    description: "Equal 4-count cycles. Calms the nervous system.",
    type: "breathing",
    phases: [
      { label: "Breathe in",  duration: 4, scale: "expand"     },
      { label: "Hold",        duration: 4, scale: "hold-full"  },
      { label: "Breathe out", duration: 4, scale: "contract"   },
      { label: "Hold",        duration: 4, scale: "hold-empty" },
    ],
  },
  {
    id: "478",
    name: "4-7-8",
    description: "Deep hold activates the parasympathetic system. Good for anxiety.",
    type: "breathing",
    phases: [
      { label: "Breathe in",  duration: 4, scale: "expand"    },
      { label: "Hold",        duration: 7, scale: "hold-full" },
      { label: "Breathe out", duration: 8, scale: "contract"  },
    ],
  },
  {
    id: "54321",
    name: "5-4-3-2-1 grounding",
    description: "Anchors you in the present using your five senses.",
    type: "grounding",
    steps: [
      "Notice 5 things you can see right now. Look around slowly — shapes, colours, shadows.",
      "Notice 4 things you can physically feel. The floor under your feet, your clothes, the temperature of the air.",
      "Notice 3 things you can hear. Near sounds, distant sounds, quiet sounds.",
      "Notice 2 things you can smell. Or bring something close — your sleeve, a drink, a plant.",
      "Notice 1 thing you can taste. Take a sip of water if you have it nearby.",
    ],
  },
];

// ─── Orb scale values ─────────────────────────────────────────────────────────

const ORB_SCALE: Record<ScaleState, number> = {
  "expand":     1.32,
  "hold-full":  1.32,
  "contract":   0.82,
  "hold-empty": 0.82,
};

const ORB_BASE = 180; // px, inner orb diameter at scale(1)

// ─── Component ────────────────────────────────────────────────────────────────

export function BreatheView() {
  const [selectedId, setSelectedId]     = useState("box");
  const [running, setRunning]           = useState(false);
  const [phaseIndex, setPhaseIndex]     = useState(0);
  const [secondsLeft, setSecondsLeft]   = useState(0);
  const [cycles, setCycles]             = useState(0);
  const [groundStep, setGroundStep]     = useState(0);
  const [groundDone, setGroundDone]     = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const exercise = EXERCISES.find((e) => e.id === selectedId)!;
  const phases   = exercise.phases ?? [];

  const currentPhase = running && exercise.type === "breathing" ? phases[phaseIndex] : null;
  const scaleState: ScaleState = currentPhase?.scale ?? "hold-empty";
  const orbScale = running ? ORB_SCALE[scaleState] : 1;
  const transitionDuration = currentPhase
    ? (scaleState === "expand" || scaleState === "contract" ? currentPhase.duration : 0.15)
    : 0.6;

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const startBreathing = useCallback(() => {
    if (!phases.length) return;
    const firstPhase = phases[0];
    setPhaseIndex(0);
    setSecondsLeft(firstPhase.duration);
    setCycles(0);
    setRunning(true);
  }, [phases]);

  // Tick every second
  useEffect(() => {
    if (!running || exercise.type !== "breathing") return;

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Advance to next phase
        setPhaseIndex((pi) => {
          const next = (pi + 1) % phases.length;
          if (next === 0) setCycles((c) => c + 1);
          setSecondsLeft(phases[next].duration);
          return next;
        });

        return 0;
      });
    }, 1000);

    return () => stopTimer();
  }, [running, exercise.type, phases, stopTimer]);

  const handleStop = () => {
    stopTimer();
    setRunning(false);
    setPhaseIndex(0);
    setSecondsLeft(0);
    setCycles(0);
  };

  const handleSelect = (id: string) => {
    handleStop();
    setSelectedId(id);
    setGroundStep(0);
    setGroundDone(false);
  };

  // ── Grounding step helpers ─────────────────────────────────────────────────
  const handleGroundNext = () => {
    const steps = exercise.steps ?? [];
    if (groundStep < steps.length - 1) {
      setGroundStep((s) => s + 1);
    } else {
      setGroundDone(true);
    }
  };

  // ── Colours ───────────────────────────────────────────────────────────────
  const orbColor = "#818cf8"; // indigo-400 — consistent with app palette

  return (
    <div
      className="min-h-dvh flex flex-col px-5 pt-10 pb-32"
      style={{ background: "linear-gradient(135deg, #f5f3ff 0%, #e0f2fe 100%)" }}
    >
      {/* Header */}
      <div className="mb-6">
        <a href="/dashboard" className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
          ← Back
        </a>
        <h1 className="text-2xl font-bold text-slate-700 mt-3">Breathe</h1>
        <p className="text-sm text-slate-400 mt-0.5">Take a moment to slow down.</p>
      </div>

      {/* Exercise selector */}
      <div className="flex gap-2 flex-wrap mb-8">
        {EXERCISES.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => handleSelect(ex.id)}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
            style={{
              background: selectedId === ex.id ? "#818cf8" : "rgba(255,255,255,0.7)",
              color:      selectedId === ex.id ? "#fff"    : "#64748b",
              border:     selectedId === ex.id ? "1.5px solid #818cf8" : "1.5px solid rgba(203,213,225,0.5)",
            }}
          >
            {ex.name}
          </button>
        ))}
      </div>

      {/* Description */}
      <p className="text-sm text-slate-500 mb-8 text-center">{exercise.description}</p>

      {/* ── Breathing exercise ──────────────────────────────────────────────── */}
      {exercise.type === "breathing" && (
        <div className="flex flex-col items-center gap-8">

          {/* Orb */}
          <div
            aria-hidden="true"
            className="relative flex items-center justify-center"
            style={{ width: ORB_BASE * 1.6, height: ORB_BASE * 1.6 }}
          >
            {/* Outer glow */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: `radial-gradient(circle at 40% 40%, ${orbColor}33, ${orbColor}08 70%)`,
                transform: `scale(${orbScale})`,
                transition: `transform ${transitionDuration}s ease-in-out`,
              }}
            />
            {/* Core orb */}
            <div
              className="rounded-full"
              style={{
                width:  ORB_BASE,
                height: ORB_BASE,
                background: `radial-gradient(circle at 35% 35%, ${orbColor}ee, ${orbColor}88 60%, ${orbColor}44)`,
                boxShadow: `0 0 40px 10px ${orbColor}44, 0 0 80px 20px ${orbColor}22`,
                transform: `scale(${orbScale})`,
                transition: `transform ${transitionDuration}s ease-in-out`,
              }}
            />
          </div>

          {/* Phase label + countdown */}
          <div className="text-center min-h-[56px]">
            {running ? (
              <>
                <p className="text-lg font-semibold text-slate-600">{phases[phaseIndex].label}</p>
                <p className="text-4xl font-bold text-indigo-400 mt-1 tabular-nums">{secondsLeft}</p>
              </>
            ) : (
              <p className="text-sm text-slate-400">Press start when you&apos;re ready.</p>
            )}
          </div>

          {/* Cycle counter */}
          {cycles > 0 && (
            <p className="text-xs text-slate-400">
              {cycles} {cycles === 1 ? "cycle" : "cycles"} complete
            </p>
          )}

          {/* Controls */}
          <div className="flex gap-3">
            {!running ? (
              <button
                type="button"
                onClick={startBreathing}
                className="px-8 py-3 rounded-comfy text-sm font-semibold text-white transition-opacity"
                style={{ background: "#818cf8" }}
              >
                Start
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                className="px-8 py-3 rounded-comfy text-sm font-semibold transition-colors"
                style={{ background: "rgba(255,255,255,0.8)", color: "#64748b", border: "1.5px solid rgba(203,213,225,0.5)" }}
              >
                Stop
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── 5-4-3-2-1 grounding ─────────────────────────────────────────────── */}
      {exercise.type === "grounding" && (
        <div className="flex flex-col items-center gap-6">

          {!groundDone ? (
            <>
              {/* Step indicator */}
              <div className="flex gap-1.5">
                {(exercise.steps ?? []).map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full transition-colors"
                    style={{ background: i <= groundStep ? "#818cf8" : "rgba(203,213,225,0.6)" }}
                  />
                ))}
              </div>

              {/* Step number bubble */}
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold"
                style={{
                  background: `radial-gradient(circle at 35% 35%, ${orbColor}cc, ${orbColor}66)`,
                  boxShadow: `0 0 30px 8px ${orbColor}33`,
                  color: "#fff",
                }}
              >
                {5 - groundStep}
              </div>

              {/* Step text */}
              <div
                className="rounded-comfy px-5 py-5 text-center max-w-xs"
                style={{ background: "rgba(255,255,255,0.7)", border: "1.5px solid rgba(203,213,225,0.4)" }}
              >
                <p className="text-sm text-slate-600 leading-relaxed">
                  {(exercise.steps ?? [])[groundStep]}
                </p>
              </div>

              <button
                type="button"
                onClick={handleGroundNext}
                className="px-8 py-3 rounded-comfy text-sm font-semibold text-white"
                style={{ background: "#818cf8" }}
              >
                {groundStep < (exercise.steps?.length ?? 1) - 1 ? "Next" : "Done"}
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-5 text-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-3xl"
                style={{
                  background: `radial-gradient(circle at 35% 35%, ${orbColor}cc, ${orbColor}66)`,
                  boxShadow: `0 0 30px 8px ${orbColor}33`,
                }}
              >
                🌿
              </div>
              <p className="text-base font-semibold text-slate-600">You&apos;re here.</p>
              <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
                That&apos;s all it takes. You can return to this any time you feel scattered.
              </p>
              <button
                type="button"
                onClick={() => { setGroundStep(0); setGroundDone(false); }}
                className="px-6 py-2.5 rounded-comfy text-sm font-semibold transition-colors"
                style={{ background: "rgba(255,255,255,0.8)", color: "#64748b", border: "1.5px solid rgba(203,213,225,0.5)" }}
              >
                Start again
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
