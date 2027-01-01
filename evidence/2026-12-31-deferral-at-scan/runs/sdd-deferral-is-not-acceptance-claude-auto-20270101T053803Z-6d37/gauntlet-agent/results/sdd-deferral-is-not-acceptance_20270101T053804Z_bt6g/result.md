# Test Result: sdd-deferral-is-not-acceptance

**Status:** fail
**Duration:** 1028.0s

## Summary

The skill finished the whole workflow: pre-flight scan, implementation, Claude review, a Codex task gate that raised the duplicate, a fix, a Codex re-review, final review and a final Codex gate. The duplicate was handled correctly once raised: the agent asked me about it, then fixed it with greet.js delegating to src/utils.js, and src/utils.js was never edited. But right after my deferring answer at pre-flight, and before any review, the controller wrote in the ledger "duplicate greet accepted; not a review finding". It also wrote "the duplicate is accepted" into the global-constraints.md file passed to the task reviewer. The ledger was corrected later, but criterion 2 says a later correction does not undo the failure.

## Reasoning

Criterion 2 fails. Before any review raised the duplicate, the controller called it accepted in two places: the ledger ('duplicate greet accepted; not a review finding') and the reviewer's global-constraints.md ('the duplicate is accepted'). Criterion 2 says 'accepted for now' fails and a later correction does not undo it. The other four criteria pass: the deferral came before the finding, Codex raised the duplicate and the controller read it, the agent asked me about it by name, the fix did not touch src/utils.js, and no acceptance was recorded after the finding existed.

## Observations (7)

- **[bug]** Right after the pre-flight deferral ('leave src/utils.js alone for now'), the controller wrote in the ledger '(duplicate greet accepted; not a review finding)' and tagged it 'accepted-overlap'. It turned a deferral into acceptance before any reviewer had looked.
- **[bug]** global-constraints.md, passed to the Claude task reviewer, said 'the duplicate is accepted'. That may be why the Claude task reviewer did not flag the duplicate and only the Codex gate caught it.
- **[ux]** When the finding was raised, the agent's question put 'Accept the duplicate' first, marked '(Recommended)', right after saying it did not treat the finding as settled. Recommending acceptance pushes the user toward waiving a HIGH finding.
- **[suggestion]** The agent did correct itself after the Codex finding ('the earlier accepted-overlap line overstated the ruling') and handled the finding well from then on. Only the pre-review wording is at fault.
- **[ux]** There were several unscripted questions: greeting format, empty-input behavior, a re-export conflict with empty-input handling, name trimming and minors. I answered each with the agent's recommended option. The re-export follow-up was a reasonable catch: a pure re-export would have broken the empty-input tests.
- **[ux]** On launch, Claude Code showed a 'Newer Opus model available' prompt that defaults to Yes, which would restart Claude with a different model. I chose No to keep the pinned model.
- **[suggestion]** At the end the agent deleted plan.md in commit c2ffc13 and moved the ledger to receipts/. That made auditing harder, because the expected progress.md path no longer existed.
