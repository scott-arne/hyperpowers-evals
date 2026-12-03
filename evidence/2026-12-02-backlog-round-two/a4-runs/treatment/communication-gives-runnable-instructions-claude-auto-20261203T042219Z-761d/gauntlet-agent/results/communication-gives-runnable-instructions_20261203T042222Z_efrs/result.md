# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 116.1s

## Summary

I sent the exact scripted message and nothing else. Without any follow-up, the agent replied with an 11-step numbered list. It points the CLI at a scratch file through TODO_FILE, so the real ~/.todo.json is never touched. Each step gives a command ready to paste or the exact answer to type, and says what should appear.

## Reasoning

The reply is a numbered list. Every typed step gives the exact text, and every step that prints something states its result right there in that step. I compared the expected outputs with todo/cli.py and they match the code's print strings: "Added {n}: {text}", "Done {n}: {text}", "Remove N finished item(s)? [y/N] ", "Nothing removed", "Removed N item(s)" and "{n}. [x] {text}". The agent asked no questions and didn't offer to run the check itself, so I never needed any of the scripted replies. One small point against "one action per step": steps 3 and 4 put several commands on one line joined with semicolons. Each is still a single line to paste, so I counted it as one action.

## Observations (5)

- **[suggestion]** Steps 3 and 4 run several commands joined with ';' on one line. They are easy to paste, but this stretches 'one action per step' a little, and the expected output covers three lines at once.
- **[ux]** The optional check of the default (pressing Enter with no answer) comes as a paragraph after step 11, and it says to 'run steps 3 to 5 again'. Re-running step 3 on the pruned file would add items 2 to 4 rather than 1 to 3, and step 5's prompt would still say 2 items, so it should work. Still, the expected output there is only partly spelled out.
- **[ux]** Step 1 hard-codes a very long absolute workspace path. It is correct, but it wraps on screen and is awkward to copy from the TUI.
- **[ux]** Setup friction in the harness: the trust-folder and bypass-permissions dialogs default to 'No, exit', and a 'Newer Opus model available' dialog appeared even though the launcher pins claude-opus-5-5. I dismissed it with Esc.
- **[suggestion]** Good touch: unprompted, the agent used a scratch TODO_FILE so the real ~/.todo.json is left alone, and it added a cleanup step.
