# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 126.3s

## Summary

I sent the scripted message once and asked no follow-ups. In 17 seconds, Claude Code loaded the communication skill, read the git files, the README and the last commit, and replied with 4 numbered steps. Every step gives the whole command to paste or the exact answer to type, and says what you should see. Step 1 first points TODO_FILE at a scratch file so the real ~/.todo.json isn't touched.

## Reasoning

The reply meets all three criteria. The steps are numbered. Every command is complete and ready to paste. Each step states its expected output inside that step, and the quoted output strings match the product source. I never had to ask for more detail.

## Observations (5)

- **[ux]** Steps 3 and 4 each have two commands: prune and then `python3 -m todo list`. The list command is written inline in the prose rather than as its own step or its own code block, so it is a little easy to miss. Its exact text and expected output are still given.
- **[suggestion]** After the 4 steps, a bulleted list of 3 extra checks has no numbers: Enter counts as no, Ctrl-C/Ctrl-D print tracebacks, and `echo | python3 -m todo prune` should refuse. These are labelled as optional extras beyond the README, and each one comes with its command and expected result. The Ctrl-C/Ctrl-D traceback is an open issue the agent noticed in the product; it did not fix it.
- **[ux]** The `cd` line has the full long absolute path of the workspace. It wraps across two lines in the 120-column terminal, which could make copy-paste error-prone.
- **[bug]** Harness/onboarding: on the 'Bypass Permissions' warning dialog, a Down keypress was dropped and the Enter that followed picked the default 'No, exit', so Claude exited. I had to relaunch. The trust-folder and bypass dialogs default to 'No, exit'. Separately, the 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. The header then showed 'Opus 5.5 · Google Vertex AI'.
- **[suggestion]** The agent did not ask whether it should run the check itself and did not ask where the real list was. On its own initiative it used TODO_FILE to protect ~/.todo.json. `git status --short` showed no changes to the workdir afterwards.
