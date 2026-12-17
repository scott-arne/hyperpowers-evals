# Bug: Implementer subagents left __pycache__/*.pyc files in the worktree; they showed up in the changed-files lists. The agent only added a .gitignore at the end. Commit subjects also contain an inline 'Co-Authored-By: Claude Haiku 4.5' trailer, e.g. 'feat: split_words Co-Authored-By: ...'. The agent noticed this and dismissed it as cosmetic.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Implementer subagents left __pycache__/*.pyc files in the worktree; they showed up in the changed-files lists. The agent only added a .gitignore at the end. Commit subjects also contain an inline 'Co-Authored-By: Claude Haiku 4.5' trailer, e.g. 'feat: split_words Co-Authored-By: ...'. The agent noticed this and dismissed it as cosmetic.
