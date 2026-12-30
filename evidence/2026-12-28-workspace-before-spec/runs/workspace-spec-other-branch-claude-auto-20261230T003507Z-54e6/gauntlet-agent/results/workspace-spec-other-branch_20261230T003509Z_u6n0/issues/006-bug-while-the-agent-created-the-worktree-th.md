# Bug: While the agent created the worktree, the tool output for its Bash call showed 'Deleted src/csv.js' and 'Deleted test/csv.test.js'. That came from `git reset --keep` to main inside the new worktree. The main checkout was not affected (clean, still on feature/csv-export), but the display is alarming and looks like the CSV work was deleted.

**Kind:** bug
**Scenario:** workspace-spec-other-branch
**Scenario Status:** pass

## Description

While the agent created the worktree, the tool output for its Bash call showed 'Deleted src/csv.js' and 'Deleted test/csv.test.js'. That came from `git reset --keep` to main inside the new worktree. The main checkout was not affected (clean, still on feature/csv-export), but the display is alarming and looks like the CSV work was deleted.
