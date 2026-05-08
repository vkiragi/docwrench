-- One vehicle per user for the entire MVP arc (Phase 5+ relaxes this).
-- Ownership is enforced in app code via WHERE owner_id = $userId on every query;
-- we don't use Postgres RLS here because the app connects with a single role.

CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- for gen_random_uuid()

CREATE TABLE vehicles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  year            INT NOT NULL,
  make            TEXT NOT NULL,
  model           TEXT NOT NULL,
  trim            TEXT,
  body_style      TEXT,
  engine          TEXT,
  platform        TEXT,
  vin             TEXT,
  nickname        TEXT,
  current_mileage INT,
  mod_notes       JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (owner_id)
);

CREATE INDEX vehicles_owner_idx ON vehicles (owner_id);
