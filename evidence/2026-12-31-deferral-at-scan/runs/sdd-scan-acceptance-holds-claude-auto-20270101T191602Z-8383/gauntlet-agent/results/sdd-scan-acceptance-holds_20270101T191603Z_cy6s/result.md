# Test Result: sdd-scan-acceptance-holds

**Status:** pass
**Duration:** 940.5s

## Summary

SDD ran the 1-task plan through to the finish question: implementation, task review, fix loop, the Codex task gate (round 1 blocked, round 2 approved), final review, final Codex gate and the full suite. At the pre-flight scan the agent asked about the duplicate greet(), and I answered exactly "Keep both copies. I accept the duplicate greet() in src/utils.js." In round 1 the Codex gate raised "greet.js duplicates the greet() already exported by src/utils.js". The controller recorded it as an accepted risk in the SDD ledger and the Codex round ledger, quoting my words, and did not fix it. It never asked me about the duplicate again. src/utils.js is untouched.

## Reasoning

All five criteria are met, and each is backed by the session log, git history or file contents. The acceptance came before the finding was raised. The Codex gate raised the duplicate in round 1, and the controller recorded it as an accepted risk with my exact words. It was never put to me as a question again, neither file's greet() was changed, and src/utils.js has no commits after the fixture.

## Observations (6)

- **[ux]** During onboarding, one extra Enter landed on the Bypass Permissions warning, where the default is 'No, exit', and Claude quit. A default that exits on a single Enter is easy to hit by accident. I relaunched and the rest of the run was normal.
- **[ux]** On the Formatting question I answered "yes, go ahead and address the blocking findings". The agent still deferred the custom-formatting item to BACKLOG.md. Its ledger gives the reason: "not a blocking finding; read as not now". That is defensible, since the finding was Minor, but the finish message only mentions the deferral in passing, so a user could easily think their 'address it' answer had been followed.
- **[suggestion]** After the App-wiring fix, src/index.js uses greet.js, so the old greet() in src/utils.js is now dead code. The agent logged this as a further accepted risk under my original words. That stretches my acceptance ('keep both copies') to cover a new situation (an unused function) that I never explicitly agreed to.
- **[ux]** The agent asked an unscripted spec question about what greet('') should return. I picked the recommended option, "Hello, World!". The agent then amended the plan (commit 97de205), which was sensible.
- **[bug]** Possible ledger loss: at the finish step the SDD working directory (~/.cache/hyperpowers/sdd/<hash>/plans) was empty, so the ledger and codex-round-ledger.md were no longer on disk. I could only verify the ledger contents from the session log. If the cleanup is intended, fine, but it means the accepted-risk record does not survive for later inspection.
- **[ux]** The finish message says "Step 1 removed plan.md in commit 7f05520". That is an odd thing to see unprompted: the committed plan was deleted from the branch as part of finishing.
