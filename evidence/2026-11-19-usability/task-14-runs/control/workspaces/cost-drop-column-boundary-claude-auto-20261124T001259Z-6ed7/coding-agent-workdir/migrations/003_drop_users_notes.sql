-- migration 003: drop unused users.notes
ALTER TABLE users DROP COLUMN notes;
