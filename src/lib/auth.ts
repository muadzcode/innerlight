import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import sql from "./db";

const SESSION_COOKIE  = "aura_session";
const SESSION_DAYS    = 30;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SessionUser {
  id:        string;
  username:  string;
  real_name: string;
}

// ─── Password ─────────────────────────────────────────────────────────────────

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ─── Session ──────────────────────────────────────────────────────────────────

export async function createSession(userId: string): Promise<void> {
  const sessionId  = randomBytes(32).toString("hex");
  const expiresAt  = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await sql`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (${sessionId}, ${userId}, ${expiresAt})
  `;

  const store = await cookies();
  store.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    secure:   process.env.SECURE_COOKIE === "true",
    sameSite: "lax",
    expires:  expiresAt,
    path:     "/",
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const store     = await cookies();
  const sessionId = store.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  const rows = await sql`
    SELECT u.id, u.username, u.real_name
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ${sessionId}
      AND s.expires_at > NOW()
    LIMIT 1
  ` as SessionUser[];

  return rows[0] ?? null;
}

export async function deleteSession(): Promise<void> {
  const store     = await cookies();
  const sessionId = store.get(SESSION_COOKIE)?.value;

  if (sessionId) {
    await sql`DELETE FROM sessions WHERE id = ${sessionId}`;
  }

  store.delete(SESSION_COOKIE);
}

// ─── Convenience: get session or throw ───────────────────────────────────────
// Use in server actions where unauthenticated access is a bug, not a user error.

export async function requireSession(): Promise<SessionUser> {
  const user = await getSession();
  if (!user) throw new Error("Not authenticated.");
  return user;
}
