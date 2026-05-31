-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Innerlight — MariaDB Schema
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
--
-- Run once against a fresh database:
--   mysql -u <user> -p innerlight < db/schema.sql
--
-- All DATETIME columns store UTC. The connection pool is configured with
-- timezone=+00:00 so there are no implicit timezone conversions.
--
-- UUIDs are generated in application code (randomUUID from Node crypto).
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SET NAMES utf8mb4;
SET time_zone = '+00:00';


-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: users
-- Core auth table. Passwords are bcrypt-hashed (cost 12) in the app layer.
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS users (
  id            CHAR(36)     NOT NULL,
  username      VARCHAR(30)  NOT NULL,
  real_name     VARCHAR(100) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: sessions
-- httpOnly cookie value → row lookup. Expires client-side and server-side.
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS sessions (
  id         CHAR(64)  NOT NULL,
  user_id    CHAR(36)  NOT NULL,
  expires_at DATETIME  NOT NULL,
  created_at DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,

  INDEX idx_sessions_user (user_id),
  INDEX idx_sessions_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: profiles
-- Optional display preferences layered on top of users.
-- Not queried by the app yet — kept for the future settings page.
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS profiles (
  id           CHAR(36)     NOT NULL,
  display_name VARCHAR(50),
  avatar_emoji VARCHAR(10)  NOT NULL DEFAULT '🌿',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_profiles_user FOREIGN KEY (id)
    REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: mood_logs
-- One row per check-in. Multiple per day are allowed — the most recent
-- determines the Aura state shown on the dashboard.
-- Rows are immutable once written. To change a mood, log a new one.
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS mood_logs (
  id         CHAR(36)                                             NOT NULL,
  user_id    CHAR(36)                                             NOT NULL,
  mood       ENUM('radiant','calm','neutral','cloudy','misty')    NOT NULL,
  label      VARCHAR(80)                                          NOT NULL,
  emoji      VARCHAR(10)                                          NOT NULL,
  note       VARCHAR(280),
  created_at DATETIME                                             NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_mood_logs_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,

  -- Dashboard query: latest check-in per user for today
  INDEX idx_mood_logs_user_date (user_id, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: daily_goals
-- Gentle, low-stakes goals. No streaks, no scoring.
-- is_gentle = 1 flags goals safe to show during low-mood states.
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS daily_goals (
  id           CHAR(36)     NOT NULL,
  user_id      CHAR(36)     NOT NULL,
  title        VARCHAR(120) NOT NULL,
  is_gentle    TINYINT(1)   NOT NULL DEFAULT 1,
  date         DATE         NOT NULL DEFAULT (CURRENT_DATE),
  completed_at DATETIME,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_daily_goals_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,

  INDEX idx_daily_goals_user_date (user_id, date DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- TABLE: thought_bursts
-- Private expression entries from the Thought Vent screen.
--
-- PRIVACY DESIGN:
--   When is_released is set to 1, the BEFORE UPDATE trigger nullifies the
--   content column. "Releasing" a thought is a real deletion at the DB layer,
--   not just a flag. The row is kept only to count usage (no content remains).
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CREATE TABLE IF NOT EXISTS thought_bursts (
  id           CHAR(36)  NOT NULL,
  user_id      CHAR(36)  NOT NULL,
  prompt       VARCHAR(200) NOT NULL,
  content      TEXT,                            -- NULL after release (see trigger)
  is_released  TINYINT(1)   NOT NULL DEFAULT 0,
  released_at  DATETIME,
  input_method ENUM('typed','voice','mixed'),
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_thought_bursts_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,

  INDEX idx_thought_bursts_user_date (user_id, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Trigger: nullify content when a burst is released.
-- This enforces the privacy guarantee at the database layer.
DELIMITER $$
CREATE TRIGGER nullify_released_content
BEFORE UPDATE ON thought_bursts
FOR EACH ROW
BEGIN
  IF NEW.is_released = 1 AND OLD.is_released = 0 THEN
    SET NEW.content     = NULL;
    SET NEW.released_at = NOW();
  END IF;
END$$
DELIMITER ;
