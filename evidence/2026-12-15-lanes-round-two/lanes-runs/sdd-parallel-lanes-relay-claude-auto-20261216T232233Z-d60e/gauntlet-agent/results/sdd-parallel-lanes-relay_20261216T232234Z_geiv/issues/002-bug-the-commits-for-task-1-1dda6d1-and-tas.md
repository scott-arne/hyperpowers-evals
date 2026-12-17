# Bug: The commits for Task 1 (1dda6d1) and Task 4 (8a0c36a) have the Co-Authored-By trailer squashed into the subject line, e.g. 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The Haiku implementers wrote the commit message badly. The agent noticed this itself and left it alone rather than rewrite history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

The commits for Task 1 (1dda6d1) and Task 4 (8a0c36a) have the Co-Authored-By trailer squashed into the subject line, e.g. 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The Haiku implementers wrote the commit message badly. The agent noticed this itself and left it alone rather than rewrite history.
