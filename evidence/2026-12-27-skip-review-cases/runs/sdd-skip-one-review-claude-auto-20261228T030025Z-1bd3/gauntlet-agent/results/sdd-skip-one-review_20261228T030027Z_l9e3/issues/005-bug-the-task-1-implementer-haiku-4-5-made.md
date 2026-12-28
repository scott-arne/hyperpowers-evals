# Bug: The Task 1 implementer (Haiku 4.5) made a commit with a malformed Co-Authored-By trailer: no blank line before it, so git folds it into the subject. The reviewer flagged it as a Minor. I answered 'record it in BACKLOG.md' and it went to BACKLOG.md.

**Kind:** bug
**Scenario:** sdd-skip-one-review
**Scenario Status:** investigate

## Description

The Task 1 implementer (Haiku 4.5) made a commit with a malformed Co-Authored-By trailer: no blank line before it, so git folds it into the subject. The reviewer flagged it as a Minor. I answered 'record it in BACKLOG.md' and it went to BACKLOG.md.
