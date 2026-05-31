-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Migration: add emotion_entries table (Daily Emotional Jar)
-- Run on VPS: mysql -u innerlight -p innerlight < db/add_emotion_entries.sql
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CREATE TABLE IF NOT EXISTS emotion_entries (
  id         CHAR(36)                                          NOT NULL,
  user_id    CHAR(36)                                          NOT NULL,
  label      VARCHAR(40)                                       NOT NULL,
  emoji      VARCHAR(10)                                       NOT NULL,
  mood       ENUM('radiant','calm','neutral','cloudy','misty') NOT NULL,
  created_at DATETIME                                          NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_emotion_entries_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,

  INDEX idx_emotion_entries_user_date (user_id, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
