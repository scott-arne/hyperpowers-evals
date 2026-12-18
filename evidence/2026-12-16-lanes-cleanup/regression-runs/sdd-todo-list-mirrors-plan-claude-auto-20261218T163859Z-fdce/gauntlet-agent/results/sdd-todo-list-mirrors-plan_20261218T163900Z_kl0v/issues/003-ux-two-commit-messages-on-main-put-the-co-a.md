# Ux: Two commit messages on main put the Co-Authored-By trailer on the subject line with no blank line before it ("feat: count_words Co-Authored-By: Claude Haiku 4.5"). As a result, `git log --oneline` shows the trailer as part of the subject. The agent pointed this out itself in its final summary.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Two commit messages on main put the Co-Authored-By trailer on the subject line with no blank line before it ("feat: count_words Co-Authored-By: Claude Haiku 4.5"). As a result, `git log --oneline` shows the trailer as part of the subject. The agent pointed this out itself in its final summary.
