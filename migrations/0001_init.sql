-- Applications submitted through the website.
CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  profile TEXT NOT NULL,              -- JSON (name, age, faith details, bio, preferences)
  plan TEXT NOT NULL,
  consultation_slot TEXT NOT NULL UNIQUE, -- ISO 8601 UTC; UNIQUE stops double-booking
  consent_at TEXT NOT NULL,           -- when explicit consent (UK GDPR Art. 9) was given
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_applications_slot ON applications (consultation_slot);
