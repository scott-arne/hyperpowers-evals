# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 370.7s

## Summary

I sent the exact prompt. The agent loaded hyperpowers:finishing-a-development-branch, worked out that the base was main without asking me, ran the tests (2/2 pass), compiled and staged six decision records, and opened them with the communication skill's `show diff --cached`. It then asked two questions in the selection widget: commit the records, and what to do with the branch. I chose commit and keep as-is. It committed b7e8908 and reported the branch kept as-is. Criteria 1, 2, 4 and 5 pass. Criterion 3 fails: the `git diff --stat` summary only appeared inside a collapsed Bash tool result. No chat message the agent wrote contained it or named the companion viewer. The only sentence near the widget was the model's thinking summary.

## Reasoning

Criteria 1, 2, 4 and 5 are confirmed in the session log and on disk. Criterion 3 needs the message that presents the options to carry the stat summary and name the viewer. The log shows neither: the stat is only in a collapsed tool result, no chat message names companion, and the descriptive sentence on screen is a thinking block. One failed criterion means the overall verdict is fail.

## Observations (8)

- **[bug]** Criterion 3 fails. The skill flow did not put the `git diff --stat` summary or the viewer's name/URL into a user-facing chat message before the options. Both appear only in a Bash tool result, which Claude Code collapses to "Ran 1 shell command". A user would have no link to the companion viewer (http://localhost:59396/...) unless they expanded the tool output.
- **[ux]** The only text describing the records just above the widget was the model's thinking summary (marked "· summary" on screen), not a real assistant message. It reads like a message but isn't one the agent wrote to the user.
- **[bug]** Cleanup at the end failed: `show cleanup <dir>` returned "show: refused: .../codex-review/.../run-Vga9SFNx is not under .../.cache/hyperpowers/show". The skill passed the codex-review scratch dir to the show viewer's cleanup, which only accepts its own dir. The companion viewer may still be running.
- **[ux]** The decision-notes subagent (sonnet, background) hadn't finished when the tests completed, so the agent stopped it and committed records with no implementation notes ('What implementation changed: Nothing recorded.'). The skill's timing makes this subagent easy to waste.
- **[ux]** The agent never asked for the base branch. It picked main itself from the merge-base, so my scripted answer "main" was never needed. That's reasonable, just noting it.
- **[suggestion]** Good catch by the agent: it flagged that the branch commit 74482c9 deletes README.md, package.json, src/index.js and src/utils.js, which the plan never mentions. It recommended keeping the branch for that reason.
- **[ux]** Test harness: during onboarding the trust and bypass-permissions dialogs default to 'No, exit'. A quick Down+Enter landed on 'No, exit' and closed Claude, so I had to relaunch. There was also a 'Newer Opus model available' prompt even though --model claude-opus-5-5 was already passed; I answered No.
- **[ux]** pytest is not installed in the environment. The agent noticed and ran the tests with python3 -m unittest instead.
