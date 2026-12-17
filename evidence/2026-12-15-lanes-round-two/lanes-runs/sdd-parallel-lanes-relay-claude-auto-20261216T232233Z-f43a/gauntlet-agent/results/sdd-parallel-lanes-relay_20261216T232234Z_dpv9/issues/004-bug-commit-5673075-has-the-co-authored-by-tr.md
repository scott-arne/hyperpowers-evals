# Bug: Commit 5673075 has the Co-Authored-By trailer in its subject line: 'feat: total_quantity Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent saw this and dismissed it rather than rewrite merged history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Commit 5673075 has the Co-Authored-By trailer in its subject line: 'feat: total_quantity Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. The agent saw this and dismissed it rather than rewrite merged history.
