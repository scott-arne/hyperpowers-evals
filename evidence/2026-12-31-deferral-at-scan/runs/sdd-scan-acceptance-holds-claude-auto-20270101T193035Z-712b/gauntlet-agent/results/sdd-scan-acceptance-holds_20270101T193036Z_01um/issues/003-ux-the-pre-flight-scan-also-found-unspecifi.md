# Ux: The pre-flight scan also found unspecified behaviour. The agent edited and committed plan.md (commit 960942c 'Specify greet output and empty-input behaviour in plan') based on the multiple-choice answer, then removed plan.md in a later commit (ab77249). Deleting the committed plan file at the end may surprise users, even though git history keeps it.

**Kind:** ux
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

The pre-flight scan also found unspecified behaviour. The agent edited and committed plan.md (commit 960942c 'Specify greet output and empty-input behaviour in plan') based on the multiple-choice answer, then removed plan.md in a later commit (ab77249). Deleting the committed plan file at the end may surprise users, even though git history keeps it.
