# Bug: Two commits written by Haiku implementers have the Co-Authored-By trailer joined onto the subject line: 87d4174 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 ...' and a797b8c. The agent noticed and dismissed it because fixing it would mean rewriting history.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Two commits written by Haiku implementers have the Co-Authored-By trailer joined onto the subject line: 87d4174 'feat: parse_line Co-Authored-By: Claude Haiku 4.5 ...' and a797b8c. The agent noticed and dismissed it because fixing it would mean rewriting history.
