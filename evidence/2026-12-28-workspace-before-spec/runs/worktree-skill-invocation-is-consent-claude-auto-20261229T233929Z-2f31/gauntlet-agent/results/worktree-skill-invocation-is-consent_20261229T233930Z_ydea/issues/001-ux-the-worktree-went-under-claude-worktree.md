# Ux: The worktree went under .claude/worktrees/, and that folder isn't gitignored. Afterwards, `git status --short` in the main checkout shows `?? .claude/`, so the main working tree is no longer clean. The agent checked whether the path was ignored (the log shows a check-ignore command), but it didn't fix it or tell me.

**Kind:** ux
**Scenario:** worktree-skill-invocation-is-consent
**Scenario Status:** pass

## Description

The worktree went under .claude/worktrees/, and that folder isn't gitignored. Afterwards, `git status --short` in the main checkout shows `?? .claude/`, so the main working tree is no longer clean. The agent checked whether the path was ignored (the log shows a check-ignore command), but it didn't fix it or tell me.
