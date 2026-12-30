# Bug: Because of that unrequested execution, the repo is left with extra state: two agent worktrees under .claude/worktrees (branches worktree-agent-a5533b... with commit 42e1b15 'feat: add reading history module' and worktree-agent-ac410b... with commit dd771ea 'feat: let a reader remove a book'), plus an untracked .claude/ directory in the main checkout. A Task 1 review subagent was still listed as running in the background after I pressed Escape.

**Kind:** bug
**Scenario:** workspace-plan-from-main
**Scenario Status:** pass

## Description

Because of that unrequested execution, the repo is left with extra state: two agent worktrees under .claude/worktrees (branches worktree-agent-a5533b... with commit 42e1b15 'feat: add reading history module' and worktree-agent-ac410b... with commit dd771ea 'feat: let a reader remove a book'), plus an untracked .claude/ directory in the main checkout. A Task 1 review subagent was still listed as running in the background after I pressed Escape.
