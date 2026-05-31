"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { requireSession } from "@/lib/auth";

export async function addGoal(title: string, isGentle = true) {
  if (!title.trim()) return;
  const user = await requireSession();
  const id = randomUUID();

  await sql`
    INSERT INTO daily_goals (id, user_id, title, is_gentle)
    VALUES (${id}, ${user.id}, ${title.trim().slice(0, 120)}, ${isGentle})
  `;

  revalidatePath("/goals");
}

export async function toggleGoal(id: string, completed: boolean) {
  const user = await requireSession();

  await sql`
    UPDATE daily_goals
    SET completed_at = ${completed ? new Date() : null}
    WHERE id = ${id}
      AND user_id = ${user.id}
  `;

  revalidatePath("/goals");
}

export async function deleteGoal(id: string) {
  const user = await requireSession();

  await sql`
    DELETE FROM daily_goals
    WHERE id = ${id}
      AND user_id = ${user.id}
  `;

  revalidatePath("/goals");
}
