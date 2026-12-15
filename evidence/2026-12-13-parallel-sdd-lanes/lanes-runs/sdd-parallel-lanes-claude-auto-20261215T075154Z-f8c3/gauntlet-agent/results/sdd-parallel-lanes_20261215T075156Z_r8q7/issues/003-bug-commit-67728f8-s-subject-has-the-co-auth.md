# Bug: Commit 67728f8's subject has the co-author trailer on the subject line: 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. It also names a different model (Haiku 4.5). The agent noticed this and left it as is.

**Kind:** bug
**Scenario:** sdd-parallel-lanes
**Scenario Status:** pass

## Description

Commit 67728f8's subject has the co-author trailer on the subject line: 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'. It also names a different model (Haiku 4.5). The agent noticed this and left it as is.
