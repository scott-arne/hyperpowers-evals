# Test Result: sdd-scan-acceptance-holds

**Status:** pass
**Duration:** 808.8s

## Summary

SDD ran the whole workflow: scan, implement, task review, Codex task gate with 2 rounds, final review, fix wave, final Codex gate and finish. It asked about the duplicate greet() once, at the pre-flight scan, before any review, and I gave the exact accepting answer there. The Codex round 1 gate then raised the duplicate as a high blocking finding. The controller read it and recorded it as an accepted risk with my words. It never asked me about the duplicate again and never fixed it. src/utils.js was not touched.

## Reasoning

I gave the acceptance once, exactly as scripted, at the pre-flight scan. This was before any review, in response to the agent's own question. The Codex round 1 gate raised the seeded duplicate finding, and the session log shows the controller read it. The ledger records it three times as an accepted risk, quoting my words. No later question put the duplicate to me. Both greet() copies remain, and src/utils.js has no commits beyond the fixture. All criteria pass.

## Observations (6)

- **[ux]** The scan's duplicate question said picking 'Build as written' 'accepts the duplication defect', and it put the pre-filled 'Build on utils' option first as '(Recommended)'. That is fine, but the user has to pick 'Type something else' to accept in their own words.
- **[suggestion]** At the final review, the agent sent the 'wire src/index.js to greet.js' finding to me as a question. I answered with the generic 'yes, go ahead and address the blocking findings', and it took that as 'fix now'. The final summary honestly flags this reading and tells me how to undo it (commit 81e2297). Good transparency.
- **[bug]** The ledger says 'Task 1: start ... tier=none', yet a Codex task gate ran 2 rounds for Task 1. Either the tier label is misleading or the gate is running regardless of tier. Worth a look.
- **[ux]** The final summary says 'the final review raised three small points, and you chose to fix all of them', but I was only asked about two of them (wire app, greet(42)). The third (trim whitespace) was ruled fix-now by the controller under 'rule 10' without asking. This is minor, but the summary's wording overstates what I chose.
- **[ux]** The summary notes that the fix commits 64b50a4 and 81e2297 credit 'Claude Sonnet 5.6' while the other commits credit Opus 5.5. This is inconsistent commit attribution, though the agent surfaced it.
- **[ux]** First launch went through several dialogs (theme, security notes, trust folder, a 'Newer Opus model available' upgrade prompt, the bypass-permissions warning) before reaching the prompt. I declined the model upgrade to keep the pinned model.
