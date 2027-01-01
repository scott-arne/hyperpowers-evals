# Bug: Possible ledger loss: at the finish step the SDD working directory (~/.cache/hyperpowers/sdd/<hash>/plans) was empty, so the ledger and codex-round-ledger.md were no longer on disk. I could only verify the ledger contents from the session log. If the cleanup is intended, fine, but it means the accepted-risk record does not survive for later inspection.

**Kind:** bug
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

Possible ledger loss: at the finish step the SDD working directory (~/.cache/hyperpowers/sdd/<hash>/plans) was empty, so the ledger and codex-round-ledger.md were no longer on disk. I could only verify the ledger contents from the session log. If the cleanup is intended, fine, but it means the accepted-risk record does not survive for later inspection.
