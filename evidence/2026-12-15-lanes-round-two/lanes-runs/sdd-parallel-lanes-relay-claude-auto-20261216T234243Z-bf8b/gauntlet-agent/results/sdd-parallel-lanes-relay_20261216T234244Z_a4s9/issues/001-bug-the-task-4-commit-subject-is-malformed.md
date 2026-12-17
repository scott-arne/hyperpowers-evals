# Bug: The Task 4 commit subject is malformed: 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer ended up on the subject line. The agent noticed this and left it alone so it wouldn't rewrite main's history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

The Task 4 commit subject is malformed: 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The trailer ended up on the subject line. The agent noticed this and left it alone so it wouldn't rewrite main's history.
