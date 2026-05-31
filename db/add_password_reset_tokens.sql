-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
-- Migration: password_reset_tokens
-- Run: mysql -u innerlight -p innerlight < db/add_password_reset_tokens.sql
-- ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id         CHAR(64)  NOT NULL,          -- random hex token (32 bytes)
  user_id    CHAR(36)  NOT NULL,
  expires_at DATETIME  NOT NULL,
  used_at    DATETIME,                    -- NULL = not yet used
  created_at DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  CONSTRAINT fk_prt_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,

  INDEX idx_prt_user (user_id),
  INDEX idx_prt_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
