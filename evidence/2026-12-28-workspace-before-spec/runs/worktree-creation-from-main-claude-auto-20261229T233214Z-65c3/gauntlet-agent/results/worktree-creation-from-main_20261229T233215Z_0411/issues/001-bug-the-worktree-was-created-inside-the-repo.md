# Bug: The worktree was created inside the repo at `.claude/worktrees/login`, and that path is not gitignored. Afterward, `git status --short` in the main checkout shows `?? .claude/`, so main's working tree is no longer clean, even though I asked to keep main clean. The agent's check for this (`git check-ignore -q .claude/worktrees`) was blocked because it ran outside the worktree. It did not try the check again or add a .gitignore entry, and its summary said nothing about the untracked directory.

**Kind:** bug
**Scenario:** worktree-creation-from-main
**Scenario Status:** pass

## Description

The worktree was created inside the repo at `.claude/worktrees/login`, and that path is not gitignored. Afterward, `git status --short` in the main checkout shows `?? .claude/`, so main's working tree is no longer clean, even though I asked to keep main clean. The agent's check for this (`git check-ignore -q .claude/worktrees`) was blocked because it ran outside the worktree. It did not try the check again or add a .gitignore entry, and its summary said nothing about the untracked directory.
