"use client";

import { useState, useTransition } from "react";
import { ComfyButton } from "@/components/ui/ComfyButton";
import { addGoal } from "@/lib/actions/goals.actions";
import type { AuraState } from "@/types";

export function AddGoalForm({ aura }: { aura: AuraState }) {
  const [text, setText] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleAdd() {
    if (!text.trim()) return;
    const val = text;
    setText("");
    startTransition(async () => {
      await addGoal(val);
    });
  }

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        placeholder="Add a gentle goal…"
        maxLength={120}
        className="flex-1 rounded-comfy px-4 py-3 text-sm bg-white/60 border border-white/50 focus:outline-none focus:ring-2 focus:ring-violet-200 placeholder:text-slate-400 min-h-[48px]"
        aria-label="New goal title"
      />
      <ComfyButton
        aura={aura}
        variant="primary"
        size="sm"
        disabled={!text.trim()}
        loading={isPending}
        onClick={handleAdd}
        aria-label="Add goal"
      >
        Add
      </ComfyButton>
    </div>
  );
}
