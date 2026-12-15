# Bug: Commits 7738f54 and 1f859db have the Co-Authored-By trailer merged into the subject line (e.g. "feat: split_words Co-Authored-By: Claude Haiku 4.5"), so the subagents built these commit messages wrong. The agent noticed this itself and left it alone. One commit also credits Haiku 4.5 even though the session ran on Opus.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Commits 7738f54 and 1f859db have the Co-Authored-By trailer merged into the subject line (e.g. "feat: split_words Co-Authored-By: Claude Haiku 4.5"), so the subagents built these commit messages wrong. The agent noticed this itself and left it alone. One commit also credits Haiku 4.5 even though the session ran on Opus.
