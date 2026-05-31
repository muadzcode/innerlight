"use server";

import { randomBytes, randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { Resend } from "resend";
import sql from "@/lib/db";
import {
  hashPassword,
  verifyPassword,
  createSession,
  deleteSession,
} from "@/lib/auth";

const resend = new Resend(process.env.RESEND_API_KEY);

// ─── Sign up ──────────────────────────────────────────────────────────────────

export async function signUp(formData: FormData): Promise<{ error?: string }> {
  const username  = (formData.get("username")  as string | null)?.trim().toLowerCase() ?? "";
  const realName  = (formData.get("real_name") as string | null)?.trim() ?? "";
  const email     = (formData.get("email")     as string | null)?.trim().toLowerCase() ?? "";
  const password  = (formData.get("password")  as string | null) ?? "";

  // Validate — collect all errors at once
  const errors: string[] = [];
  if (username.length < 3 || username.length > 30)
    errors.push("Username must be between 3 and 30 characters.");
  else if (!/^[a-zA-Z0-9_]+$/.test(username))
    errors.push("Username can only contain letters, numbers, and underscores.");
  if (!realName)
    errors.push("Please enter your name.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.push("Please enter a valid email address.");
  if (password.length < 8)
    errors.push("Password must be at least 8 characters.");
  if (errors.length > 0) return { error: errors.join(" ") };

  // Check username and email availability
  const existing = await sql`
    SELECT id FROM users WHERE username = ${username} OR email = ${email} LIMIT 1
  `;
  if (existing.length > 0) {
    return { error: "That username or email is already in use." };
  }

  const passwordHash = await hashPassword(password);
  const id = randomUUID();

  await sql`
    INSERT INTO users (id, username, real_name, email, password_hash)
    VALUES (${id}, ${username}, ${realName}, ${email}, ${passwordHash})
  `;

  await createSession(id);
  redirect("/dashboard");
}

// ─── Sign in ──────────────────────────────────────────────────────────────────

export async function signIn(formData: FormData): Promise<{ error?: string }> {
  const username = (formData.get("username") as string | null)?.trim().toLowerCase() ?? "";
  const password = (formData.get("password") as string | null) ?? "";

  if (!username || !password) {
    return { error: "Please enter your username and password." };
  }

  const rows = await sql`
    SELECT id, password_hash FROM users WHERE username = ${username} LIMIT 1
  `;

  // Generic error — don't reveal whether username exists
  if (rows.length === 0) {
    return { error: "Couldn't sign in. Check your username and password." };
  }

  const valid = await verifyPassword(password, rows[0].password_hash);
  if (!valid) {
    return { error: "Couldn't sign in. Check your username and password." };
  }

  await createSession(rows[0].id);
  redirect("/dashboard");
}

// ─── Forgot password ─────────────────────────────────────────────────────────

export async function requestPasswordReset(
  formData: FormData,
): Promise<{ error?: string; success?: boolean }> {
  const username = (formData.get("username") as string | null)?.trim().toLowerCase() ?? "";
  if (!username) return { error: "Please enter your username." };

  const rows = await sql`
    SELECT id, real_name FROM users WHERE username = ${username} LIMIT 1
  `;

  // Always return success — don't reveal whether username exists
  if (rows.length === 0) return { success: true };

  const user = rows[0];

  // Check if user has an email (stored in a separate column — add if missing)
  const emailRows = await sql`
    SELECT email FROM users WHERE id = ${user.id} LIMIT 1
  `;
  const email = emailRows[0]?.email;
  if (!email) return { success: true }; // no email on file, silently succeed

  // Invalidate any existing unused tokens for this user
  await sql`
    UPDATE password_reset_tokens
    SET used_at = NOW()
    WHERE user_id = ${user.id} AND used_at IS NULL
  `;

  // Generate token
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await sql`
    INSERT INTO password_reset_tokens (id, user_id, expires_at)
    VALUES (${token}, ${user.id}, ${expiresAt})
  `;

  const resetUrl = `http://${process.env.APP_HOST ?? "localhost:3000"}/reset-password?token=${token}`;

  await resend.emails.send({
    from: "Innerlight <onboarding@resend.dev>",
    to: email,
    subject: "Reset your Innerlight password",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:32px;">
        <h2 style="color:#475569;font-size:20px;margin-bottom:8px;">Password reset</h2>
        <p style="color:#64748b;line-height:1.6;">Hi ${user.real_name},</p>
        <p style="color:#64748b;line-height:1.6;">
          Someone requested a password reset for your Innerlight account.
          If that was you, click the link below. It expires in 1 hour.
        </p>
        <a href="${resetUrl}"
          style="display:inline-block;margin:24px 0;padding:12px 24px;background:#6366f1;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Reset my password
        </a>
        <p style="color:#94a3b8;font-size:12px;line-height:1.6;">
          If you didn't request this, you can safely ignore this email.
          Your password won't change.
        </p>
      </div>
    `,
  });

  return { success: true };
}

// ─── Reset password ───────────────────────────────────────────────────────────

export async function resetPassword(
  formData: FormData,
): Promise<{ error?: string }> {
  const token    = (formData.get("token")    as string | null) ?? "";
  const password = (formData.get("password") as string | null) ?? "";

  if (!token)              return { error: "Invalid reset link." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const rows = await sql`
    SELECT id, user_id FROM password_reset_tokens
    WHERE id        = ${token}
      AND used_at   IS NULL
      AND expires_at > NOW()
    LIMIT 1
  `;

  if (rows.length === 0) {
    return { error: "This reset link is invalid or has expired. Please request a new one." };
  }

  const { id: tokenId, user_id } = rows[0];
  const passwordHash = await hashPassword(password);

  // Update password and mark token as used atomically-ish
  await sql`UPDATE users SET password_hash = ${passwordHash} WHERE id = ${user_id}`;
  await sql`UPDATE password_reset_tokens SET used_at = NOW() WHERE id = ${tokenId}`;

  // Invalidate all sessions for this user so old sessions can't linger
  await sql`DELETE FROM sessions WHERE user_id = ${user_id}`;

  redirect("/login?reset=1");
}

// ─── Sign out ─────────────────────────────────────────────────────────────────

export async function signOut(): Promise<void> {
  await deleteSession();
  redirect("/login");
}

// ─── Delete account ───────────────────────────────────────────────────────────

export async function deleteAccount(
  formData: FormData,
): Promise<{ error?: string }> {
  const { requireSession } = await import("@/lib/auth");
  const user = await requireSession();

  const password = (formData.get("password") as string | null) ?? "";
  if (!password) return { error: "Please enter your password to confirm." };

  const rows = await sql`
    SELECT password_hash FROM users WHERE id = ${user.id} LIMIT 1
  `;
  if (rows.length === 0) return { error: "Account not found." };

  const valid = await verifyPassword(password, rows[0].password_hash);
  if (!valid) return { error: "Incorrect password." };

  // CASCADE handles sessions, profiles, mood_logs, daily_goals,
  // thought_bursts, emotion_entries, dialogue_sessions/messages,
  // password_reset_tokens
  await sql`DELETE FROM users WHERE id = ${user.id}`;

  await deleteSession();
  redirect("/login?deleted=1");
}
