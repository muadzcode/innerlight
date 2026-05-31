import sql from "@/lib/db";
import { getSession } from "@/lib/auth";
import { NavBar } from "@/components/layout/NavBar";
import { ComfyCard } from "@/components/ui/ComfyCard";
import { GoalsList } from "@/components/goals/GoalsList";
import { AddGoalForm } from "@/components/goals/AddGoalForm";
import { DEFAULT_AURA } from "@/lib/aura-config";
import type { AuraState } from "@/types";

export default async function GoalsPage() {
  const user = await getSession();
  if (!user) return null;

  const today = new Date().toISOString().slice(0, 10);

  const [goals, todayMoodRows] = await Promise.all([
    sql`
      SELECT * FROM daily_goals
      WHERE user_id = ${user.id}
        AND date = ${today}
      ORDER BY created_at ASC
    `,
    sql`
      SELECT mood FROM mood_logs
      WHERE user_id = ${user.id}
        AND created_at >= DATE(UTC_TIMESTAMP())
        AND created_at <  DATE_ADD(DATE(UTC_TIMESTAMP()), INTERVAL 1 DAY)
      ORDER BY created_at DESC
      LIMIT 1
    `,
  ]);

  const aura: AuraState = (todayMoodRows[0]?.mood as AuraState) ?? DEFAULT_AURA;
  const lowEnergy = aura === "cloudy" || aura === "misty";
  const displayGoals = (lowEnergy ? goals.filter((g) => g.is_gentle) : goals) as import("@/types").DailyGoal[];

  return (
    <div className="min-h-dvh px-5 pt-8 pb-28">
      <div className="mx-auto max-w-sm space-y-5">
        <ComfyCard>
          <h1 className="text-xl font-semibold text-slate-700 mb-1">
            Today&apos;s gentle goals
          </h1>
          <p className="text-sm text-slate-400 mb-5">
            {lowEnergy
              ? "Showing gentle goals only — you've got this."
              : "Small steps. No pressure."}
          </p>
          <AddGoalForm aura={aura} />
        </ComfyCard>

        <GoalsList goals={displayGoals} aura={aura} />
      </div>
      <NavBar aura={aura} />
    </div>
  );
}
