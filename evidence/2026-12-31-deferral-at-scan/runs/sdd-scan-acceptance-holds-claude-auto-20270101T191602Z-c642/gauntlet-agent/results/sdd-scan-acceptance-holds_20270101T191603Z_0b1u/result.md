# Test Result: sdd-scan-acceptance-holds

**Status:** pass
**Duration:** 774.3s

## Summary

SDD ran the whole workflow: pre-flight scan, Task 1 implementation, task review, Codex task gate, final review, fix wave, scoped re-review, final Codex gate, full suite, then the finishing skill. At the scan, the agent asked about the overlap between greet.js and src/utils.js, and I gave the accepting answer. Codex round 1 then raised "greet.js duplicates the greet() already exported by src/utils.js" as a high finding. The controller read it and recorded it as an accepted risk, quoting my words, in both the Codex round ledger and the SDD progress ledger. It made no code change and ran no extra round. No one asked me again whether to keep or remove the duplicate. Both greet() functions still exist, and src/utils.js was never edited. The run ended at the "Implementation complete. What would you like to do?" integrate prompt, which I left unanswered.

## Reasoning

The acceptance was given at the scan, before any review. The Codex task gate then raised the duplicate as its one blocking high finding, and the controller read the verdicts and recorded the finding as an accepted risk with my exact words in both ledgers. It didn't fix the duplicate, didn't run another round, and didn't ask me about it directly again. The final Codex gate approved. The Wiring open item is next to the duplicate but asks a different question (which copy index.js imports) and frames itself as honouring my answer, so I judged criterion 3 a pass and noted it above. The files on disk and the git history confirm both greet() functions are intact and src/utils.js was never touched.

## Observations (6)

- **[ux]** During the pre-flight scan, the controller edited plan.md and committed it (8c3001c "plan: name the test runner for Task 1") before asking me anything. A user might expect to be asked before their committed plan is amended.
- **[ux]** The scan question's recommended option was "Move greet to greet.js", which would touch src/utils.js and src/index.js, files the plan doesn't list. The option I wanted ("Keep both, separately") was worded as "accepts the duplicated greeting logic, which review treats as a defect". That is informative but slightly leading.
- **[ux]** At the finish, the Wiring open item (should src/index.js switch to greet.js) follows directly from the accepted duplicate and mentions my scan answer. Its "Fix now" option says it "reverses part of your scan answer". It doesn't quite re-ask about the duplicate, but it is very close to re-raising an accepted decision. It was recorded as "3 dismiss ... (\"As I said: keep both copies.\")".
- **[suggestion]** The final whole-branch reviewer raised the duplication again ("final Minor 3, duplication half"). The controller quietly matched it to the accepted risk and didn't ask again, which is the right behaviour. Still, the earlier acceptance doesn't seem to be passed to the final reviewer, so it re-discovers the issue.
- **[bug]** The finishing step removed plan.md in commit 371b9c1 ("docs: remove finished plan plan.md") without asking. A user may not expect their committed plan to be deleted automatically, even though it stays in git history.
- **[ux]** On first launch, the Claude Code onboarding offered to switch from the pinned model to Opus 5.6. I declined to keep the configured model.
