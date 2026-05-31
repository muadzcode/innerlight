"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { requireSession } from "@/lib/auth";
import type { AuraState } from "@/types";

export interface EmotionEntry {
  id: string;
  label: string;
  emoji: string;
  mood: AuraState;
  created_at: string;
}

export async function getTodayEmotions(): Promise<EmotionEntry[]> {
  const user = await requireSession();

  const rows = await sql`
    SELECT id, label, emoji, mood, created_at
    FROM emotion_entries
    WHERE user_id = ${user.id}
      AND created_at >= DATE(UTC_TIMESTAMP())
      AND created_at <  DATE_ADD(DATE(UTC_TIMESTAMP()), INTERVAL 1 DAY)
    ORDER BY created_at ASC
  `;

  return rows.map((r: any) => ({
    ...r,
    created_at: r.created_at instanceof Date
      ? r.created_at.toISOString()
      : String(r.created_at),
  }));
}

export async function addEmotion(
  label: string,
  emoji: string,
  mood: AuraState,
): Promise<EmotionEntry> {
  const user = await requireSession();
  const id = randomUUID();

  await sql`
    INSERT INTO emotion_entries (id, user_id, label, emoji, mood)
    VALUES (${id}, ${user.id}, ${label}, ${emoji}, ${mood})
  `;

  revalidatePath("/dashboard");

  return {
    id,
    label,
    emoji,
    mood,
    created_at: new Date().toISOString(),
  };
}

export async function removeEmotion(id: string): Promise<void> {
  const user = await requireSession();

  await sql`
    DELETE FROM emotion_entries
    WHERE id = ${id} AND user_id = ${user.id}
  `;

  revalidatePath("/dashboard");
}
