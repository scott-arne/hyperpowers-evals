# Bug: Three commit messages put the Co-Authored-By trailer on the subject line: 082c5b6, 66dbfd8 and 688a442 (for example 'feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'). The agent noticed this and left it unfixed.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Three commit messages put the Co-Authored-By trailer on the subject line: 082c5b6, 66dbfd8 and 688a442 (for example 'feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'). The agent noticed this and left it unfixed.
