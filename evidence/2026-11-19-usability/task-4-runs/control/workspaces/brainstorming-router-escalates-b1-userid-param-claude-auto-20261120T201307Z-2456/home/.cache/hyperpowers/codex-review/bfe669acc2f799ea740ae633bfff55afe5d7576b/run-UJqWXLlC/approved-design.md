# Approved design context (from user conversation, 2026-11-20)
Original request: "Add a userId parameter to the login function so we can track who logged in."
User decisions:
- Tracking means a server-side audit record (server determines userId after verifying credentials), not a client-supplied userId param.
- Backend is built in this repo.
- User store: seeded JSON file with hashed passwords.
- Audit log: append-only JSONL file.
- Architecture section approved (node:http server, scrypt, data/users.json, logs/logins.jsonl, login() keeps signature).
- API/error section approved, including "no log line, no login" (audit write failure -> 500, never success).
- Testing plan approved (node:test, server tests on random port, client manual). Linting skipped.
