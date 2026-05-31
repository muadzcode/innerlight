"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { requireSession } from "@/lib/auth";
import type { AuraState } from "@/types";
import { MOOD_OPTIONS } from "@/lib/aura-config";

export async function submitMoodLog(mood: AuraState, note?: string) {
  const user   = await requireSession();
  const option = MOOD_OPTIONS.find((o) => o.state === mood);
  if (!option) throw new Error("Invalid mood state.");

  const trimmedNote = note?.trim().slice(0, 280) || null;
  const id = randomUUID();

  await sql`
    INSERT INTO mood_logs (id, user_id, mood, label, emoji, note)
    VALUES (${id}, ${user.id}, ${mood}, ${option.description}, ${option.emoji}, ${trimmedNote})
  `;

  revalidatePath("/dashboard");
  revalidatePath("/checkin");
}

export async function getTodayMood() {
  const user = await requireSession();

  const rows = await sql`
    SELECT mood, label, emoji, created_at
    FROM mood_logs
    WHERE user_id = ${user.id}
      AND created_at >= DATE(UTC_TIMESTAMP())
      AND created_at <  DATE_ADD(DATE(UTC_TIMESTAMP()), INTERVAL 1 DAY)
    ORDER BY created_at DESC
    LIMIT 1
  `;

  return rows[0] ?? null;
}
