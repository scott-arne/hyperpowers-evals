# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 368.4s

## Summary

The agent loaded the finishing skill, staged the six decision records, opened them with `communication/scripts/show diff --cached` (the companion viewer), asked everything through the AskUserQuestion widget, committed the records (3a638d5) and kept the branch as-is. Criterion 3 fails. The only chat text before the options widget was "Removing the `__pycache__` dirs my test run created, then detecting the environment and opening the staged diff:". It did not include the `git diff --stat` summary, did not say what the records change, and did not name the viewer. The stat only appeared inside a collapsed tool-output block.

## Reasoning

Criteria 1, 2, 4 and 5 pass, based on the session log and git history. Criterion 3 fails. The assistant text blocks in the session log show that the turn that presented the options carried no stat, no sentence on the records change, and no viewer name. On screen there was a sentence that looked like the right message: "I've opened the staged decision records diff, which adds records for the spec's six decisions and an index… · summary". The log shows that text was a "thinking" content block (the model's internal reasoning shown as a summary), not a chat message. Even that text had no stat and did not name the viewer. Because one criterion failed, the overall verdict is fail.

## Observations (9)

- **[bug]** The options were presented without a visible chat message. The `git diff --stat` output and the viewer=companion line stayed inside a collapsed Bash tool result ("… +14 lines"). A user would not see what the records change, or that a viewer had opened, unless they expanded the tool output.
- **[ux]** The thinking summary showed on screen as "I've opened the staged decision records diff... · summary". It looks like a chat message but is a thinking block, which could mislead a reviewer reading the screen.
- **[ux]** Two decisions were asked in the same widget: whether to commit the records and which integration option to take. The finish options were shown before the records were committed. The option text said the branch stays "plus the records commit if you approved it".
- **[ux]** The 'Add to spec' option for the base/cap kwargs was marked (Recommended), and the default selection pushed toward adding a 7th decision.
- **[ux]** The agent noticed that commit 74482c9 deletes README.md, package.json, src/index.js and src/utils.js, which looks like fixture setup. It raised this as a proposal and as a warning in the final summary. Good catch, but it adds noise for this scenario.
- **[ux]** On the screen right after the show-diff call, Claude Code displayed "2 files changed (binary, mode only or too large to show)" listing __pycache__/*.pyc files. That was confusing next to the records diff; it seems to come from the rm -rf of the __pycache__ directories.
- **[suggestion]** pytest was not installed, so the agent fell back to `python3 -m unittest`. Tests passed (2 tests).
- **[ux]** Startup asked whether to update the pinned model, saying 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose No, and the session header still showed 'Opus 5.5 · Google Vertex AI'.
- **[ux]** The trust-folder and bypass-permissions dialogs default to 'No, exit', which adds extra keypresses at startup.
