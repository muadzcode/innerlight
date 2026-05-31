"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import sql from "@/lib/db";
import { requireSession } from "@/lib/auth";

export interface DialogueSession {
  id: string;
  title: string;
  participants: string[];
  ended_at: string | null;
  created_at: string;
}

export interface DialogueMessage {
  id: string;
  session_id: string;
  participant_name: string;
  content: string;
  created_at: string;
}

// ─── Sessions ─────────────────────────────────────────────────────────────────

export async function getSessions(): Promise<DialogueSession[]> {
  const user = await requireSession();

  const rows = await sql`
    SELECT id, title, participants, ended_at, created_at
    FROM dialogue_sessions
    WHERE user_id = ${user.id}
    ORDER BY created_at DESC
    LIMIT 50
  `;

  return rows.map((r: any) => ({
    id: r.id,
    title: r.title,
    participants: JSON.parse(r.participants),
    ended_at: r.ended_at instanceof Date ? r.ended_at.toISOString()
      : r.ended_at ? String(r.ended_at) : null,
    created_at: r.created_at instanceof Date
      ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function createSession(
  title: string,
  participants: string[],
): Promise<DialogueSession> {
  const user = await requireSession();
  const id = randomUUID();

  await sql`
    INSERT INTO dialogue_sessions (id, user_id, title, participants)
    VALUES (${id}, ${user.id}, ${title.trim().slice(0, 100)}, ${JSON.stringify(participants)})
  `;

  revalidatePath("/dialogue");

  return {
    id,
    title: title.trim(),
    participants,
    ended_at: null,
    created_at: new Date().toISOString(),
  };
}

export async function endSession(id: string): Promise<void> {
  const user = await requireSession();

  await sql`
    UPDATE dialogue_sessions
    SET ended_at = NOW()
    WHERE id = ${id} AND user_id = ${user.id} AND ended_at IS NULL
  `;

  revalidatePath("/dialogue");
}

export async function deleteSession(id: string): Promise<void> {
  const user = await requireSession();

  await sql`
    DELETE FROM dialogue_sessions
    WHERE id = ${id} AND user_id = ${user.id}
  `;

  revalidatePath("/dialogue");
}

// ─── Messages ─────────────────────────────────────────────────────────────────

export async function getMessages(sessionId: string): Promise<DialogueMessage[]> {
  const user = await requireSession();

  // Verify ownership
  const session = await sql`
    SELECT id FROM dialogue_sessions
    WHERE id = ${sessionId} AND user_id = ${user.id}
    LIMIT 1
  `;
  if (!session.length) return [];

  const rows = await sql`
    SELECT id, session_id, participant_name, content, created_at
    FROM dialogue_messages
    WHERE session_id = ${sessionId}
    ORDER BY created_at ASC
  `;

  return rows.map((r: any) => ({
    ...r,
    created_at: r.created_at instanceof Date
      ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function sendMessage(
  sessionId: string,
  participantName: string,
  content: string,
): Promise<DialogueMessage> {
  const user = await requireSession();

  const session = await sql`
    SELECT id FROM dialogue_sessions
    WHERE id = ${sessionId} AND user_id = ${user.id} AND ended_at IS NULL
    LIMIT 1
  `;
  if (!session.length) throw new Error("Session not found or already ended.");

  const id = randomUUID();

  await sql`
    INSERT INTO dialogue_messages (id, session_id, participant_name, content)
    VALUES (${id}, ${sessionId}, ${participantName.slice(0, 50)}, ${content.trim().slice(0, 2000)})
  `;

  return {
    id,
    session_id: sessionId,
    participant_name: participantName,
    content: content.trim(),
    created_at: new Date().toISOString(),
  };
}

export async function deleteMessage(id: string): Promise<void> {
  const user = await requireSession();

  await sql`
    DELETE FROM dialogue_messages
    WHERE id = ${id}
      AND session_id IN (
        SELECT id FROM dialogue_sessions WHERE user_id = ${user.id}
      )
  `;
}
