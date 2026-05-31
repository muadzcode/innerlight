-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Migration: self-dialogue tables
-- Run: mysql -u innerlight -p innerlight < db/add_dialogue.sql
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CREATE TABLE IF NOT EXISTS dialogue_sessions (
  id           CHAR(36)      NOT NULL,
  user_id      CHAR(36)      NOT NULL,
  title        VARCHAR(100)  NOT NULL,
  participants TEXT          NOT NULL,  -- JSON array of participant names
  ended_at     DATETIME,               -- NULL = still active
  created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_dialogue_sessions_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,

  INDEX idx_dialogue_sessions_user (user_id, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS dialogue_messages (
  id               CHAR(36)  NOT NULL,
  session_id       CHAR(36)  NOT NULL,
  participant_name VARCHAR(50) NOT NULL,
  content          TEXT       NOT NULL,
  created_at       DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_dialogue_messages_session FOREIGN KEY (session_id)
    REFERENCES dialogue_sessions (id) ON DELETE CASCADE,

  INDEX idx_dialogue_messages_session (session_id, created_at ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
