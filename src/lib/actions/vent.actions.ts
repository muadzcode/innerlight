"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { requireSession } from "@/lib/auth";

type InputMethod = "typed" | "voice" | "mixed";

export async function saveThoughtBurst(data: {
  prompt: string;
  content: string;
  inputMethod: InputMethod;
}): Promise<{ id: string }> {
  if (!data.content.trim()) throw new Error("Content cannot be empty.");
  const user = await requireSession();

  // Pre-generate UUID — MariaDB doesn't support RETURNING
  const id = randomUUID();

  await sql`
    INSERT INTO thought_bursts (id, user_id, prompt, content, input_method)
    VALUES (
      ${id},
      ${user.id},
      ${data.prompt.slice(0, 200)},
      ${data.content.trim().slice(0, 2000)},
      ${data.inputMethod}
    )
  `;

  return { id };
}

export async function releaseBurst(id: string): Promise<void> {
  const user = await requireSession();

  await sql`
    UPDATE thought_bursts
    SET is_released = 1
    WHERE id = ${id}
      AND user_id = ${user.id}
      AND is_released = 0
  `;

  revalidatePath("/vent");
}

export async function getRecentBursts() {
  const user = await requireSession();

  const rows = await sql`
    SELECT id, prompt, content, input_method, created_at
    FROM thought_bursts
    WHERE user_id    = ${user.id}
      AND is_released = 0
      AND content IS NOT NULL
    ORDER BY created_at DESC
    LIMIT 10
  `;

  return rows;
}
