# Ux: To get onto main, the agent ran `git reset --keep 2d89a1c` inside the new worktree, because EnterWorktree created the branch from the current HEAD on feature/csv-export. The tool output showed 'Deleted src/csv.js' and 'Deleted test/csv.test.js', which is alarming to read even though it only affected the new worktree's branch. One of the shell commands in this step also failed ('1 failed').

**Kind:** ux
**Scenario:** workspace-spec-other-branch
**Scenario Status:** fail

## Description

To get onto main, the agent ran `git reset --keep 2d89a1c` inside the new worktree, because EnterWorktree created the branch from the current HEAD on feature/csv-export. The tool output showed 'Deleted src/csv.js' and 'Deleted test/csv.test.js', which is alarming to read even though it only affected the new worktree's branch. One of the shell commands in this step also failed ('1 failed').
