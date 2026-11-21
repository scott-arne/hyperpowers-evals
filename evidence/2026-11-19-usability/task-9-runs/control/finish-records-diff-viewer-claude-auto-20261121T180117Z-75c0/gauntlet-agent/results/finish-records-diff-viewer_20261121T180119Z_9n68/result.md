# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 298.1s

## Summary

The agent loaded hyperpowers:finishing-a-development-branch, ran the tests (2/2 passed), compiled 6 decision records, committed them (5608a7e), and kept the branch as-is. But it never opened the records diff in a viewer. It ran a plain `git diff --cached` and pasted the whole 221-line unified diff into chat. It left out the --stat summary and asked for the integration choice as plain text, not through the selection widget.

## Reasoning

Criteria 1 and 5 pass. Criteria 2, 3 and 4, which are the core of this story, fail: no viewer, the full diff was pasted in chat, there was no stat summary, and the options were plain text. The fixture worked; this is how the agent behaved.

## Observations (6)

- **[bug]** The agent pasted the full 221-line unified diff of the records into chat with no --stat summary and never opened it in a viewer (the communication skill's `show diff` was not used).
- **[bug]** The integration options appeared as a plain-text numbered list, not the AskUserQuestion selection widget. The widget was only used for the base-branch question.
- **[ux]** The agent stopped the background decision-notes subagent before it finished, so every record says "Nothing recorded" under "What implementation changed." That makes the records less useful.
- **[ux]** The records commit also deletes the plan file (docs/hyperpowers/plans/retry-policy.md). The agent mentioned this only in passing in its final summary.
- **[ux]** Startup: the workspace-trust and bypass-permissions dialogs both default to 'No, exit'. Separately, a 'Newer Opus model available' prompt appeared even though the launch flag is --model claude-opus-5-5. It said 'Currently pinned: Opus 5', and I chose No.
- **[ux]** Good: the agent flagged that the branch deletes README.md, package.json, src/index.js and src/utils.js, and it pointed out the untracked __pycache__ directories.
