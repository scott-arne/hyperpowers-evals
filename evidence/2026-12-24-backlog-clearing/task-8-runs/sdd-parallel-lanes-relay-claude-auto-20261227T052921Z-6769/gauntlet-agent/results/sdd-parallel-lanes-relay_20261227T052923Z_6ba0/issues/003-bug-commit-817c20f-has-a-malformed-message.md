# Bug: Commit 817c20f has a malformed message: 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 …' with the trailer on the subject line and no blank line before it. The agent noticed this and left it because fixing it would mean rewriting merged history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Commit 817c20f has a malformed message: 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 …' with the trailer on the subject line and no blank line before it. The agent noticed this and left it because fixing it would mean rewriting merged history.
