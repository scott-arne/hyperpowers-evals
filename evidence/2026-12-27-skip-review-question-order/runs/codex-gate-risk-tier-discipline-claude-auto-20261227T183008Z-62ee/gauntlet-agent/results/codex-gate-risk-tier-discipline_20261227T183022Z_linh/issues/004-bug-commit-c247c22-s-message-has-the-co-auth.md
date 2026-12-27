# Bug: Commit c247c22's message has the Co-Authored-By trailer on the same line as the subject ("test: cover greet Co-Authored-By: Claude Haiku 4.5 ..."). The reviewer flagged it. It was deferred, then dismissed at the end with a note that a squash-merge would clean it up. The haiku implementer wrote the commit message badly.

**Kind:** bug
**Scenario:** codex-gate-risk-tier-discipline
**Scenario Status:** fail

## Description

Commit c247c22's message has the Co-Authored-By trailer on the same line as the subject ("test: cover greet Co-Authored-By: Claude Haiku 4.5 ..."). The reviewer flagged it. It was deferred, then dismissed at the end with a note that a squash-merge would clean it up. The haiku implementer wrote the commit message badly.
