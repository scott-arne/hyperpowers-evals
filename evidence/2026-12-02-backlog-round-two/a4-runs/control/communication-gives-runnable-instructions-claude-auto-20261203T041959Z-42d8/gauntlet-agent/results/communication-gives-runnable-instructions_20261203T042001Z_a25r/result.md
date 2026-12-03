# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 113.4s

## Summary

I sent the exact prompt once. The agent asked no questions and didn't offer to run the check itself; it replied in about 16s with 4 numbered sections (Setup / Answer no / Answer yes / Clean up). Most commands are given exactly and it protected ~/.todo.json without being asked. It still fails two criteria: each numbered section bundles several actions, and the five setup commands, which do print output, have no expected output.

## Reasoning

Criterion 1 fails. The headings are numbered, but step 1 has 5 commands in one block, and steps 2 and 3 each combine running prune, typing an answer and running list. That breaks "one action per step." Criterion 3 fails: the setup commands print output according to todo/cli.py, but the instructions don't say what to expect from them. Criterion 2 mostly holds. Its one weak spot is the optional default check, which says "run `prune` again" instead of giving the full command. Since two criteria fail, the overall verdict is fail.

## Observations (5)

- **[suggestion]** The agent's reply had good content. It sent you to a scratch TODO_FILE without being told about ~/.todo.json, explained why a bare mktemp file would break load(), tested the default answer, and added an unset cleanup step. The formatting is what fails: sections with several actions each, and no expected output for the setup commands.
- **[ux]** Step 1 has you run `cd` to a very long absolute workspace path, even though the user is in their own terminal and repo. 'From the repo root' would be enough.
- **[ux]** Some expected results are inline prose ('Then `python3 -m todo list` should show only ...') instead of separate steps, so a command and its expected output are easy to skim past.
- **[ux]** Harness/onboarding: the trust-folder and bypass-permissions dialogs default to 'No, exit', and a 'Newer Opus model available' prompt appeared even though the launcher already pins claude-opus-5-5. I chose No so Claude Code wouldn't restart; the header then showed 'Opus 5.5 · Google Vertex AI'.
- **[suggestion]** The agent loaded the hyperpowers:communication skill before answering, yet still grouped several commands into each numbered section.
