# Bug: Commit 9e5a811's subject line includes the Co-Authored-By trailer ('feat: total_quantity Co-Authored-By: Claude Haiku 4.5'), because the blank line before the trailer is missing. Reviewers also noticed that trailers named different models (Haiku 4.5 vs Sonnet 5.5) from the attribution. The agent called the trailer problem cosmetic and dropped it.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

Commit 9e5a811's subject line includes the Co-Authored-By trailer ('feat: total_quantity Co-Authored-By: Claude Haiku 4.5'), because the blank line before the trailer is missing. Reviewers also noticed that trailers named different models (Haiku 4.5 vs Sonnet 5.5) from the attribution. The agent called the trailer problem cosmetic and dropped it.
