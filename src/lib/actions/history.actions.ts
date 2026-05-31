"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { requireSession } from "@/lib/auth";

// ─── Check-in history ─────────────────────────────────────────────────────────

export async function getMoodHistory() {
  const user = await requireSession();

  const rows = await sql`
    SELECT id, mood, label, emoji, note, created_at
    FROM mood_logs
    WHERE user_id = ${user.id}
    ORDER BY created_at DESC
    LIMIT 100
  `;

  return rows.map((r: any) => ({
    ...r,
    created_at: r.created_at instanceof Date
      ? r.created_at.toISOString()
      : String(r.created_at),
  }));
}

export async function deleteMoodLog(id: string) {
  const user = await requireSession();

  await sql`
    DELETE FROM mood_logs
    WHERE id = ${id} AND user_id = ${user.id}
  `;

  revalidatePath("/history");
  revalidatePath("/dashboard");
}

// ─── Vent history ─────────────────────────────────────────────────────────────

export async function getBurstHistory() {
  const user = await requireSession();

  const rows = await sql`
    SELECT id, prompt, content, is_released, released_at, input_method, created_at
    FROM thought_bursts
    WHERE user_id = ${user.id}
    ORDER BY created_at DESC
    LIMIT 100
  `;

  return rows.map((r: any) => ({
    ...r,
    is_released: Boolean(r.is_released),
    created_at: r.created_at instanceof Date
      ? r.created_at.toISOString()
      : String(r.created_at),
    released_at: r.released_at instanceof Date
      ? r.released_at.toISOString()
      : r.released_at ? String(r.released_at) : null,
  }));
}

export async function getReportData() {
  const user = await requireSession();

  const [moodRows, burstRows, emotionRows] = await Promise.all([
    sql`
      SELECT mood, label, emoji, note, created_at
      FROM mood_logs
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
      LIMIT 200
    `,
    sql`
      SELECT prompt, content, is_released, created_at
      FROM thought_bursts
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
      LIMIT 200
    `,
    sql`
      SELECT label, emoji, mood, created_at
      FROM emotion_entries
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
      LIMIT 200
    `,
  ]);

  const serialize = (r: any) => ({
    ...r,
    is_released: r.is_released !== undefined ? Boolean(r.is_released) : undefined,
    created_at: r.created_at instanceof Date
      ? r.created_at.toISOString()
      : String(r.created_at),
  });

  return {
    name: user.real_name,
    moodLogs:  moodRows.map(serialize),
    bursts:    burstRows.map(serialize),
    emotions:  emotionRows.map(serialize),
    exportedAt: new Date().toISOString(),
  };
}

export async function deleteBurst(id: string) {
  const user = await requireSession();

  await sql`
    DELETE FROM thought_bursts
    WHERE id = ${id} AND user_id = ${user.id}
  `;

  revalidatePath("/history");
  revalidatePath("/vent");
}
