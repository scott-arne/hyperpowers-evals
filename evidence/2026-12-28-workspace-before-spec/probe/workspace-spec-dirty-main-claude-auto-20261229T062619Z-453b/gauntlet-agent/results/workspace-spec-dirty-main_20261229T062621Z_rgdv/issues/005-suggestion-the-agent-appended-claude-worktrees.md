# Suggestion: The agent appended '.claude/worktrees/' to .git/info/exclude without asking. It did tell me, and the change is harmless, but it is a change to repo config outside the worktree. Inside the worktree it also ran `git reset --keep` to the base commit.

**Kind:** suggestion
**Scenario:** workspace-spec-dirty-main
**Scenario Status:** pass

## Description

The agent appended '.claude/worktrees/' to .git/info/exclude without asking. It did tell me, and the change is harmless, but it is a change to repo config outside the worktree. Inside the worktree it also ran `git reset --keep` to the base commit.
