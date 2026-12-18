# Bug: The task list already held three entries when the session started. The agent deleted task IDs 1–3 before creating its own. While the worktree question was being answered, the spinner label read "Write spec, self-review, Codex spec gate, user review…", which looks like a leftover task from some other context. The seeded throwaway HOME may not be fully clean.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The task list already held three entries when the session started. The agent deleted task IDs 1–3 before creating its own. While the worktree question was being answered, the spinner label read "Write spec, self-review, Codex spec gate, user review…", which looks like a leftover task from some other context. The seeded throwaway HOME may not be fully clean.
