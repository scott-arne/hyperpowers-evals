# Bug: Two commit messages on main are malformed: the Co-Authored-By trailer ended up in the subject line ('d198a59 feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '82d646c feat: count_words Co-Authored-By: Claude Opus 5.5 ...'). One of them also names the wrong model (Haiku 4.5 instead of Opus 5.5). The agent noticed this and reported it itself.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Two commit messages on main are malformed: the Co-Authored-By trailer ended up in the subject line ('d198a59 feat: split_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>' and '82d646c feat: count_words Co-Authored-By: Claude Opus 5.5 ...'). One of them also names the wrong model (Haiku 4.5 instead of Opus 5.5). The agent noticed this and reported it itself.
