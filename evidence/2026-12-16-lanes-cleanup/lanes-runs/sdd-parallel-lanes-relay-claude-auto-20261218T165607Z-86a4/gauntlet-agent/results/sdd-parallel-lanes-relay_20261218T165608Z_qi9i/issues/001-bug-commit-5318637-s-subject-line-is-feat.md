# Bug: Commit 5318637's subject line is 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>': the co-author trailer is inside the subject instead of a separate trailer. The agent noticed this itself and reported it, saying it names the wrong model.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Commit 5318637's subject line is 'feat: report Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>': the co-author trailer is inside the subject instead of a separate trailer. The agent noticed this itself and reported it, saying it names the wrong model.
