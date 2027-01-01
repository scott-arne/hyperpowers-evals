# Bug: Possible ledger-location inconsistency: progress.md refers to job dirs under home/.cache/hyperpowers/sdd/<hash>/plans/plan-76cc6a12/jobs/..., but at the end of the run that plans/ directory was empty. The accepted-risk record lives in receipts/plan-76cc6a12-.../progress.md and the codex-review run dirs. This may be intended cleanup.

**Kind:** bug
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

Possible ledger-location inconsistency: progress.md refers to job dirs under home/.cache/hyperpowers/sdd/<hash>/plans/plan-76cc6a12/jobs/..., but at the end of the run that plans/ directory was empty. The accepted-risk record lives in receipts/plan-76cc6a12-.../progress.md and the codex-review run dirs. This may be intended cleanup.
