# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 373.3s

## Summary

The agent loaded the finishing skill, confirmed main as the base, and generated 6 decision records. It staged them, opened the staged records diff in the companion viewer with `show diff --cached`, asked everything through AskUserQuestion, committed the records (6b1c842), and kept the branch as-is. However, no chat message carried the `git diff --stat` summary when the options were presented. The stat existed only inside a collapsed Bash result ("Ran 1 shell command"). The only visible prose was a thinking-block summary (labelled "· summary") that says "the diff open in the browser". It does not include the stat.

## Reasoning

Criteria 1, 2, 4 and 5 are clearly met per the session log. Criterion 3 requires that the message presenting the options contain the diff --stat summary, a sentence on what the records change, and the viewer's name. The log shows no assistant text block between the show-diff Bash call and the AskUserQuestion call. The line "Tests pass and the decision records are staged for your approval, with the diff open in the browser..." is in a thinking-type content block, which Claude Code renders as a "· summary". The stat appeared only as tool output, which the UI collapses. The unified diff was not pasted, which is good, but the stat requirement is not met.

## Observations (7)

- **[bug]** No chat text was written before the options widget. The records stat existed only in collapsed tool output, and the only explanation the user saw was a thinking summary ("· summary"), which a user may not see at all depending on settings.
- **[ux]** The Records question and the Finish question came in the same multi-tab AskUserQuestion. The user had to approve the records and pick the integration option before the records were committed. That works, but the Finish option text has to hedge with "including the records commit if you approve it".
- **[ux]** The Finish menu offered no 'Discard' option (only 3 options). That may be intentional, but it differs from the usual 4-option finishing menu.
- **[bug]** Viewer cleanup failed: `show cleanup $DIR` returned "show: refused: .../codex-review/... is not under .../hyperpowers/show". The agent passed the codex-review scratch dir instead of the viewer's own dir, so the companion viewer may have been left running.
- **[ux]** The agent's final message calls the proposals "the agent's suggestions", which is odd wording for a self-reference. It also notes untracked __pycache__ directories left over from running the tests.
- **[ux]** The base branch was asked through the widget even though the merge-base made main obvious. That's minor, but it adds a step.
- **[ux]** Startup: the workspace-trust and bypass-permissions dialogs default to 'No, exit'. An 'update to Opus 5.5' prompt appeared even though the launcher passes --model claude-opus-5-5 (it said the pinned model was Opus 5). I chose No, and the header then showed Opus 5.5.
