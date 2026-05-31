"use client";

import { useTransition } from "react";
import { toggleGoal, deleteGoal } from "@/lib/actions/goals.actions";
import { AURA_VISUAL } from "@/lib/aura-config";
import type { AuraState, DailyGoal } from "@/types";
import { Trash2 } from "lucide-react";

interface GoalsListProps {
  goals: DailyGoal[];
  aura: AuraState;
}

function GoalItem({ goal, aura }: { goal: DailyGoal; aura: AuraState }) {
  const [isPending, startTransition] = useTransition();
  const visual = AURA_VISUAL[aura];
  const completed = !!goal.completed_at;

  return (
    <li
      className="flex items-center gap-3 rounded-comfy px-4 py-3 transition-all"
      style={{
        background: completed ? `${visual.orbColor}18` : "rgba(255,255,255,0.6)",
        border: `1px solid ${completed ? visual.orbColor + "44" : "rgba(255,255,255,0.5)"}`,
        opacity: isPending ? 0.6 : 1,
      }}
    >
      {/* Checkbox */}
      <button
        type="button"
        aria-label={completed ? "Mark incomplete" : "Mark complete"}
        aria-pressed={completed}
        onClick={() =>
          startTransition(async () => {
            await toggleGoal(goal.id, !completed);
          })
        }
        className="h-6 w-6 flex-shrink-0 rounded-full border-2 flex items-center justify-center transition-all"
        style={{
          borderColor: completed ? visual.orbColor : "#cbd5e1",
          background: completed ? visual.orbColor : "transparent",
          minHeight: "unset",
          minWidth: "unset",
        }}
      >
        {completed && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden="true">
            <path d="M1 4l3 3 5-6" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <span
        className="flex-1 text-sm"
        style={{
          color: completed ? "#94a3b8" : "#334155",
          textDecoration: completed ? "line-through" : "none",
        }}
      >
        {goal.title}
      </span>

      <button
        type="button"
        aria-label="Delete goal"
        onClick={() =>
          startTransition(async () => {
            await deleteGoal(goal.id);
          })
        }
        className="rounded-lg p-1.5 transition-opacity hover:opacity-60"
        style={{ color: "#94a3b8", minHeight: "unset", minWidth: "unset" }}
      >
        <Trash2 size={13} aria-hidden="true" />
      </button>
    </li>
  );
}

export function GoalsList({ goals, aura }: GoalsListProps) {
  if (goals.length === 0) {
    return (
      <div
        className="comfy-card px-5 py-8 text-center text-sm"
        style={{ color: "#94a3b8" }}
      >
        No goals yet today.
        <br />
        <span className="opacity-70">Even "just breathe" counts.</span>
      </div>
    );
  }

  return (
    <ul className="space-y-2" aria-label="Today's goals">
      {goals.map((g) => (
        <GoalItem key={g.id} goal={g} aura={aura} />
      ))}
    </ul>
  );
}
