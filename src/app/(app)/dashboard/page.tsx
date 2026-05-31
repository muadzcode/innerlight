import sql from "@/lib/db";
import { getSession } from "@/lib/auth";
import { AuraDashboard } from "@/components/aura/AuraDashboard";
import { NavBar } from "@/components/layout/NavBar";
import { DEFAULT_AURA } from "@/lib/aura-config";
import { getNudge, getStreakMessage } from "@/lib/nudges";
import { getTodayEmotions } from "@/lib/actions/jar.actions";
import { getProfile } from "@/lib/actions/settings.actions";
import type { AuraState } from "@/types";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) return null; // Layout already redirects — this is a type guard

  const [todayMoodRows, recentMoodRows, todayEmotions, profile] = await Promise.all([
    sql`
      SELECT mood FROM mood_logs
      WHERE user_id = ${user.id}
        AND created_at >= DATE(UTC_TIMESTAMP())
        AND created_at <  DATE_ADD(DATE(UTC_TIMESTAMP()), INTERVAL 1 DAY)
      ORDER BY created_at DESC
      LIMIT 1
    `,
    // One entry per day for the last 14 days — used for streak calculation
    sql`
      SELECT mood, DATE(created_at) AS day
      FROM mood_logs
      WHERE user_id = ${user.id}
        AND created_at >= DATE_SUB(DATE(UTC_TIMESTAMP()), INTERVAL 14 DAY)
      GROUP BY DATE(created_at)
      ORDER BY day DESC
    `,
    getTodayEmotions(),
    getProfile(),
  ]);

  const displayName = profile.display_name || user.real_name;

  const todayMood = todayMoodRows[0] ?? null;
  const state: AuraState = (todayMood?.mood as AuraState) ?? DEFAULT_AURA;

  // Compute consecutive low-mood streak (cloudy or misty, going backwards by day)
  const LOW_MOODS = new Set(["cloudy", "misty"]);
  let lowStreak = 0;
  for (const row of recentMoodRows) {
    if (LOW_MOODS.has(row.mood)) lowStreak++;
    else break;
  }

  const streakMessage = getStreakMessage(lowStreak);
  const nudgeMessage = streakMessage?.nudge ?? getNudge(state).message;

  // Weekly reflection — shown on Sundays (UTC getDay() === 0)
  const now = new Date();
  const isReflectionDay = now.getUTCDay() === 0;
  const year = now.getUTCFullYear();
  // ISO week number
  const startOfYear = new Date(Date.UTC(year, 0, 1));
  const weekNum = Math.ceil(((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getUTCDay() + 1) / 7);
  const reflectionWeekKey = `${year}-W${String(weekNum).padStart(2, "0")}`;

  return (
    <>
      <AuraDashboard
        state={state}
        displayName={displayName}
        avatarEmoji={profile.avatar_emoji}
        checkedInToday={!!todayMood}
        nudgeMessage={nudgeMessage}
        todayEmotions={todayEmotions}
        streakGreeting={streakMessage?.greeting ?? null}
        lowStreak={lowStreak}
        isReflectionDay={isReflectionDay}
        reflectionWeekKey={reflectionWeekKey}
      />
      <NavBar aura={state} />
    </>
  );
}
