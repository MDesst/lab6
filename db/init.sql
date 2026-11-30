CREATE TABLE links (
  id           BIGSERIAL PRIMARY KEY,
  code         VARCHAR(32) NOT NULL UNIQUE,
  original_url TEXT        NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  visits       INTEGER     NOT NULL DEFAULT 0 CHECK (visits >= 0),
  CONSTRAINT code_format CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$')
);