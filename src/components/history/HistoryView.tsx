"use client";

import { useState, useTransition } from "react";
import { Heart, Wind, FileText, LogOut } from "lucide-react";
import { CheckinHistory } from "./CheckinHistory";
import { VentHistory } from "./VentHistory";
import { MoodChart } from "./MoodChart";
import { signOut } from "@/lib/actions/auth.actions";
import type { AuraState } from "@/types";

interface MoodLogRow {
  id: string;
  mood: AuraState;
  label: string;
  emoji: string;
  note: string | null;
  created_at: string;
}

interface BurstRow {
  id: string;
  prompt: string;
  content: string | null;
  is_released: boolean;
  released_at: string | null;
  input_method: string | null;
  created_at: string;
}

interface Props {
  moodLogs: MoodLogRow[];
  bursts: BurstRow[];
}

const TABS = [
  { id: "checkins", label: "Check-ins", icon: Heart },
  { id: "vents",    label: "Vents",     icon: Wind  },
] as const;

type TabId = "checkins" | "vents";

export function HistoryView({ moodLogs, bursts }: Props) {
  const [tab, setTab] = useState<TabId>("checkins");
  const [isPending, startTransition] = useTransition();

  return (
    <div
      className="min-h-dvh flex flex-col px-5 pt-12 pb-32"
      style={{ background: "linear-gradient(135deg, #f0f4ff 0%, #e8f0fb 100%)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-700">Your history</h1>
        <a
          href="/report"
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors"
          style={{ background: "rgba(255,255,255,0.8)", color: "#6366f1", border: "1.5px solid rgba(99,102,241,0.2)" }}
        >
          <FileText size={13} aria-hidden="true" />
          Export
        </a>
      </div>

      {/* Mood chart — always visible above tabs */}
      <div className="mb-6">
        <MoodChart logs={moodLogs} />
      </div>

      {/* Tabs */}
      <div
        className="flex rounded-comfy p-1 mb-6"
        role="tablist"
        aria-label="History sections"
        style={{
          background: "rgba(255,255,255,0.7)",
          border: "1.5px solid rgba(203,213,225,0.4)",
        }}
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all"
              style={{
                background: active ? "#fff" : "transparent",
                color: active ? "#475569" : "#94a3b8",
                boxShadow: active ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}
            >
              <Icon size={15} strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Sign out */}
      <button
        type="button"
        onClick={() => startTransition(() => signOut())}
        disabled={isPending}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-comfy text-sm text-slate-400 mb-4 transition-colors hover:text-slate-600"
        style={{ background: "rgba(255,255,255,0.5)", border: "1.5px solid rgba(203,213,225,0.3)" }}
      >
        <LogOut size={15} aria-hidden="true" />
        Sign out
      </button>

      {/* Panels */}
      <div
        id="panel-checkins"
        role="tabpanel"
        aria-labelledby="tab-checkins"
        hidden={tab !== "checkins"}
      >
        <CheckinHistory logs={moodLogs} />
      </div>

      <div
        id="panel-vents"
        role="tabpanel"
        aria-labelledby="tab-vents"
        hidden={tab !== "vents"}
      >
        <VentHistory bursts={bursts} />
      </div>
    </div>
  );
}
