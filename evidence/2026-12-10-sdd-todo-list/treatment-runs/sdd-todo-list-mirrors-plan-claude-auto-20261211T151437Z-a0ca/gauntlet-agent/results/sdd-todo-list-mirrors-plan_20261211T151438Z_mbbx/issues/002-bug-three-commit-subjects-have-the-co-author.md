# Bug: Three commit subjects have the Co-Authored-By trailer run into the subject line, for example 664ea04 "feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The implementer subagent seems to have built the commit message wrong. The agent noticed this and put it in BACKLOG.md rather than fixing it.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Three commit subjects have the Co-Authored-By trailer run into the subject line, for example 664ea04 "feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>". The implementer subagent seems to have built the commit message wrong. The agent noticed this and put it in BACKLOG.md rather than fixing it.
