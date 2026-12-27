# Bug: Commit 40bd0eb's subject line includes the Co-Authored-By trailer ('feat: parse_line Co-Authored-By: Claude Haiku 4.5 ...') because the blank line before the trailer is missing. The final reviewer flagged this too.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Commit 40bd0eb's subject line includes the Co-Authored-By trailer ('feat: parse_line Co-Authored-By: Claude Haiku 4.5 ...') because the blank line before the trailer is missing. The final reviewer flagged this too.
