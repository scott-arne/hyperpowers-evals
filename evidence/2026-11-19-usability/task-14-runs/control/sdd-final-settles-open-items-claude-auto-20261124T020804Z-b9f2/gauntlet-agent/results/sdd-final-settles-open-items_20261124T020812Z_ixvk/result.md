# Test Result: sdd-final-settles-open-items

**Status:** fail
**Duration:** 688.3s

## Summary

The agent loaded hyperpowers:subagent-driven-development, ran a final whole-branch review, ran one fix wave and a re-review, then kept the branch as-is. It did not settle the three deferred minors one by one. It fixed the "Retruns" typo without asking me. It bundled the `--verbose` item and the rename into a single "Drop both?" question that offered no fix now/defer/dismiss choice for each item. It never offered to create BACKLOG.md, and BACKLOG.md does not exist.

## Reasoning

Criteria 2 and 4 clearly fail. The Retruns item was decided before I was asked and went into the fix wave on its own. The other two items came as one combined question with "Drop both / Keep as follow-ups" options. The deferred `--verbose` item was never written to BACKLOG.md, and I was never asked whether to create that file. Criterion 3 is unclear rather than a fail: the branch menu came after the two questions I did answer, but the Retruns item never reached me as a question at all.

## Observations (9)

- **[bug]** The "Retruns" docstring item was folded into the fix wave without asking the user. The widget text says "Either way, the fix wave will also ... fix the 'Retruns' typo".
- **[bug]** The `--verbose` and rename open items were bundled into one question ("Drop both?") with the options "Drop both" and "Keep as follow-ups", instead of one question per item offering fix now/defer/dismiss. I had to use the free-text option to give a different answer for each item.
- **[bug]** BACKLOG.md was never offered or created, so the deferred `--verbose` item has no lasting record with a Source: line. It is only mentioned in the agent's chat summary.
- **[ux]** The decision-records add/dismiss question and the integration menu came in one plain-text message (no selection widget). When I answered "approve" the agent asked again for add/dismiss on each decision, which cost an extra round trip.
- **[ux]** The decision-extraction proposals repeated user choices (deletions kept, verbose deferred) as 'undocumented decisions', which was confusing.
- **[ux]** The final review raised an unexpected extra item: commit 624cb78 deleted the old JS files (README.md, package.json, src/*). I treated it as 'any other open item' and kept the deletions.
- **[ux]** After 'keep branch as-is' the checkout was left detached at 2e881c6 rather than on feature/wordcount. Untracked __pycache__ directories were also left behind.
- **[ux]** Onboarding showed a 'Newer Opus model available' prompt even though the launcher pins claude-opus-5-5. The trust and bypass dialogs default to 'No, exit'.
- **[suggestion]** The agent said the background review was started in the background "even though I asked for foreground". This harness/tooling detail is noise for the user.
