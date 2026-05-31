"use server";

import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { requireSession } from "@/lib/auth";

export interface Profile {
  display_name: string | null;
  avatar_emoji: string;
}

export async function getProfile(): Promise<Profile> {
  const user = await requireSession();

  const rows = await sql`
    SELECT display_name, avatar_emoji
    FROM profiles
    WHERE id = ${user.id}
    LIMIT 1
  `;

  return rows[0] ?? { display_name: null, avatar_emoji: "🌿" };
}

export async function updateProfile(
  formData: FormData,
): Promise<{ error?: string }> {
  const user = await requireSession();

  const displayName = (formData.get("display_name") as string | null)?.trim() || null;
  const avatarEmoji = (formData.get("avatar_emoji") as string | null)?.trim() || "🌿";

  if (displayName && displayName.length > 50) {
    return { error: "Display name must be 50 characters or fewer." };
  }

  // Upsert — insert if no profile exists yet, update if it does
  await sql`
    INSERT INTO profiles (id, display_name, avatar_emoji)
    VALUES (${user.id}, ${displayName}, ${avatarEmoji})
    ON DUPLICATE KEY UPDATE
      display_name = ${displayName},
      avatar_emoji = ${avatarEmoji}
  `;

  revalidatePath("/dashboard");
  revalidatePath("/settings");

  return {};
}
