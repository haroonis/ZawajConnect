-- Organiser workflow: where each application is up to, and private notes.
ALTER TABLE applications ADD COLUMN status TEXT NOT NULL DEFAULT 'new';
ALTER TABLE applications ADD COLUMN notes TEXT NOT NULL DEFAULT '';
