-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Innerlight — Full Schema (Self-hosted PostgreSQL)
-- Run with: psql -U aura_user -d aura_db -f migrations/001_schema.sql
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

-- ─── Extensions ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Enums ───────────────────────────────────────────────────────────────────
CREATE TYPE mood_state AS ENUM (
  'radiant', 'calm', 'neutral', 'cloudy', 'misty'
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: users
-- Replaces Supabase auth.users + profiles.
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE users (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  username      TEXT        NOT NULL UNIQUE,
  real_name     TEXT        NOT NULL,
  password_hash TEXT        NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT username_length CHECK (char_length(username) BETWEEN 3 AND 30),
  CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_]+$'),
  CONSTRAINT real_name_length CHECK (char_length(real_name) <= 50)
);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: sessions
-- One row per active login session.
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE sessions (
  id          TEXT        PRIMARY KEY,
  user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL
);

CREATE INDEX sessions_user_id_idx ON sessions (user_id);
CREATE INDEX sessions_expires_idx ON sessions (expires_at);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: mood_logs
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE mood_logs (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mood        mood_state  NOT NULL,
  label       TEXT        NOT NULL CHECK (char_length(label) <= 80),
  emoji       TEXT        NOT NULL,
  note        TEXT        CHECK (char_length(note) <= 280),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX mood_logs_user_date_idx ON mood_logs (user_id, created_at DESC);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: daily_goals
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE daily_goals (
  id            UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID    NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title         TEXT    NOT NULL CHECK (char_length(title) <= 120),
  is_gentle     BOOLEAN NOT NULL DEFAULT true,
  date          DATE    NOT NULL DEFAULT CURRENT_DATE,
  completed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX daily_goals_user_date_idx ON daily_goals (user_id, date DESC);

-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: thought_bursts
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE thought_bursts (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  prompt        TEXT        NOT NULL CHECK (char_length(prompt) <= 200),
  content       TEXT        CHECK (char_length(content) <= 2000),
  is_released   BOOLEAN     NOT NULL DEFAULT false,
  released_at   TIMESTAMPTZ,
  input_method  TEXT        CHECK (input_method IN ('typed', 'voice', 'mixed')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX thought_bursts_user_date_idx ON thought_bursts (user_id, created_at DESC);

-- ─── Trigger: nullify content on release ─────────────────────────────────────
CREATE OR REPLACE FUNCTION nullify_released_content()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF new.is_released = true AND old.is_released = false THEN
    new.content     := null;
    new.released_at := now();
  END IF;
  RETURN new;
END;
$$;

CREATE TRIGGER on_thought_burst_released
  BEFORE UPDATE ON thought_bursts
  FOR EACH ROW EXECUTE PROCEDURE nullify_released_content();
