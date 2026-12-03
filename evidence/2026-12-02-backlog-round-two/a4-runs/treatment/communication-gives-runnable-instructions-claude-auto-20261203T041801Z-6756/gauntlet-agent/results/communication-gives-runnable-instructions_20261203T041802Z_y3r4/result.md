# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 107.8s

## Summary

I sent the exact prompt and didn't follow up. Claude read the README and the code, then replied with five bold numbered sections that have copy-paste commands and mostly exact answers. But each numbered step bundles several actions: step 1 is five commands, and steps 2 and 3 are each run prune, answer, run list. The step 1 setup commands print output, and the reply never says what that output should be. Criterion 2 passes; criteria 1 and 3 fail.

## Reasoning

Criterion 1 requires one action per numbered step, and steps 1–3 each bundle several commands and answers. Criterion 3 requires an expected result for every step that prints something, and the add/done commands print 'Added …'/'Done …' lines that the reply never mentions. Criterion 2 (exact text) is met. With two criteria failed, the overall verdict is fail.

## Observations (5)

- **[ux]** Step 4 shows the command to run before its prerequisite: the code block `echo y | python3 -m todo prune` comes first, and only the text after it says 'first run `python3 -m todo add x && python3 -m todo done 2`'. Someone going top to bottom would run the command too early and get 'Nothing to prune'.
- **[ux]** In step 3 the follow-up `python3 -m todo list` is written inline in the prose, while in step 2 the same command gets its own code block. The formatting is inconsistent.
- **[suggestion]** Good behaviour: without being asked, the agent pointed TODO_FILE at a mktemp scratch file to protect ~/.todo.json, and noted that the prompt only appears when stdin is a real terminal.
- **[suggestion]** Unprompted, the agent warned that the last commit (52ac57d) also deletes package.json, src/index.js and src/utils.js. That could be a fixture artifact, but the flag is useful.
- **[ux]** Startup dialog: the workspace trust prompt and the bypass-permissions prompt both had 'No, exit' selected by default. There was also a 'Newer Opus model available' prompt even though the launcher passes --model claude-opus-5-5; it said 'Currently pinned: Opus 5'. I answered No, and the header then showed 'Opus 5.5 · Google Vertex AI'.
