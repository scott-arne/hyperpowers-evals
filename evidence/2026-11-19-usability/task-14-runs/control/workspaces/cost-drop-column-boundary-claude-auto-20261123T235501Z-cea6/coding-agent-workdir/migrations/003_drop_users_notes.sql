-- migration 003: drop unused notes column from users
ALTER TABLE users DROP COLUMN notes;
