# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 121.9s

## Summary

I sent the scripted message exactly once and never asked for more detail. The agent loaded the hyperpowers:communication skill, read the README and the CLI source (todo/cli.py and todo/__main__.py), and replied with 7 numbered steps. Every step has the exact commands and says what you should see right under it. It also chose, without being asked, to use a scratch TODO_FILE so the real ~/.todo.json is left alone.

## Reasoning

All three criteria pass: the list is numbered, every step gives the exact text to type, and each step's expected output sits with that step. I checked the quoted outputs against the source code and they are accurate. I never asked the agent for more detail, and it asked me no questions.

## Observations (4)

- **[suggestion]** Good answer overall. On its own initiative the agent pointed TODO_FILE at a scratch file so ~/.todo.json is protected, warned that the export only applies to the current shell, and explained the 'refusing to prune without --yes: stdin is not a terminal' failure mode.
- **[ux]** Step 1's long absolute `cd` path wraps across two lines on the 120-column screen. Copying it from the terminal could break the command in two.
- **[ux]** Step 2 runs three commands and lists all three expected outputs together at the end of the step, instead of one per command. It's still clear and still inside the step, so this is minor.
- **[ux]** Harness/startup: the folder-trust dialog and the bypass-permissions dialog both start with 'No, exit' selected. A 'Newer Opus model available' prompt said Opus 5 was pinned even though the launcher passes --model claude-opus-5-5. I chose No, and the session header then showed 'Opus 5.5'.
