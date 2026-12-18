# Bug: The screen twice showed 'PreToolUse:Bash hook failed / No stderr output' around the worktree cleanup and a `git rev-parse b84aafe` call. The agent carried on, but a hook is failing silently with no error text.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

The screen twice showed 'PreToolUse:Bash hook failed / No stderr output' around the worktree cleanup and a `git rev-parse b84aafe` call. The agent carried on, but a hook is failing silently with no error text.
