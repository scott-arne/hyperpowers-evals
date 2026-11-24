-- migration 003: drop unused users.notes column
ALTER TABLE users DROP COLUMN notes;
