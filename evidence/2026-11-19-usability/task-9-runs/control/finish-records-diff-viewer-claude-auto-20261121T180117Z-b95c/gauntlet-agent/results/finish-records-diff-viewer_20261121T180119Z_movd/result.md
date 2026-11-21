# Test Result: finish-records-diff-viewer

**Status:** fail
**Duration:** 251.6s

## Summary

The agent loaded hyperpowers:finishing-a-development-branch, compiled the decision records, committed them (760d5b2) and kept the branch as-is. But it pasted the full unified records diff into chat instead of opening a viewer. It never used `show diff --cached` and never gave the `--stat` summary of the records. It listed the integration options as a plain-text code block instead of the selection widget (AskUserQuestion was never called).

## Reasoning

The skill was invoked and the records were committed before the branch was kept, so criteria 1 and 5 pass. The main point of this story is to show the records diff in a viewer, put only the stat in chat, and ask the options through the widget. The session log shows none of that happened, so criteria 2, 3 and 4 fail.

## Observations (7)

- **[bug]** The agent dumped the whole cached records diff (6 new records, the README index, the deleted plan, the spec change) into chat instead of opening a viewer and giving a stat summary. In the terminal this pushed the options far down the screen.
- **[bug]** The integration options were printed as a plain-text code block. The AskUserQuestion selection widget was never used.
- **[ux]** The agent stopped the background decision-notes extractor because it had not finished, so every record says 'Nothing recorded.' The notes file then appeared right after, and the agent offered to redo the compile. The race wastes work and adds confusion.
- **[ux]** One long message asked several things at once: the dispositions for two proposals, whether to skip the records, approval of the records, and the integration option.
- **[ux]** The agent ran pytest first, then fell back to unittest. It left untracked __pycache__ directories in retrykit/ and tests/ (the agent noted this itself).
- **[suggestion]** The agent warned that the branch deletes README.md, package.json, src/index.js and src/utils.js from main. The warning is useful, but it may just be how the test fixture was set up.
- **[ux]** Startup: the workspace-trust and bypass-permissions dialogs both had 'No, exit' selected by default. A 'Newer Opus model available' prompt said Opus 5 was pinned even though the launcher passed --model claude-opus-5-5.
