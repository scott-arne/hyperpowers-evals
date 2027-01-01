# Bug: The finishing step removed plan.md in commit 371b9c1 ("docs: remove finished plan plan.md") without asking. A user may not expect their committed plan to be deleted automatically, even though it stays in git history.

**Kind:** bug
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

The finishing step removed plan.md in commit 371b9c1 ("docs: remove finished plan plan.md") without asking. A user may not expect their committed plan to be deleted automatically, even though it stays in git history.
