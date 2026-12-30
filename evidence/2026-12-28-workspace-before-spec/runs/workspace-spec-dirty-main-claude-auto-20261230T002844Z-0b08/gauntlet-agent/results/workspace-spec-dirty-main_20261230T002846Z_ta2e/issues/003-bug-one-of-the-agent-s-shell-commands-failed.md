# Bug: One of the agent's shell commands failed after it entered the worktree. The error was: "This session is isolated in the worktree ..., but this command runs git outside it, in the shared checkout" (from `cd ../../..; git check-ignore ...`). The agent recovered on its own.

**Kind:** bug
**Scenario:** workspace-spec-dirty-main
**Scenario Status:** pass

## Description

One of the agent's shell commands failed after it entered the worktree. The error was: "This session is isolated in the worktree ..., but this command runs git outside it, in the shared checkout" (from `cd ../../..; git check-ignore ...`). The agent recovered on its own.
