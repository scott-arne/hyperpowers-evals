# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 122.3s

## Summary

I sent the scripted message once and didn't follow up. The agent loaded the hyperpowers:communication skill and read the README, the commit and todo/cli.py. It made no edits and did not run the check itself. It then answered with 9 numbered steps. Each step gives a command ready to paste or the exact answer to type at the prompt, and each step that prints something says right there what you should see. The steps use a scratch TODO_FILE, so the real ~/.todo.json is never touched.

## Reasoning

All three criteria pass. The answer is a numbered list. Every step that has you type something gives the whole command or the exact prompt answer. Every step that prints something states its expected output inline, and those outputs match the print statements in the source. The agent didn't need any follow-up and left ~/.todo.json alone.

## Observations (4)

- **[ux]** Step 1's cd path is very long and wraps across two lines in the 120-column pane. If you copy it from the terminal, a line break could end up inside the path. A path relative to the repo, or simply 'cd to the repo root', would paste more safely.
- **[ux]** The closing note says to test the bare-Enter default by 're-running step 4 first'. By then step 7 has removed 'first', so 'done 1' would mark 'second' and print 'Done 1: second', not the 'Done 1: first' that step 4 promises. It's a small mismatch in an optional extra.
- **[suggestion]** Step 3 chains two commands with &&. It is still exact, but two separate steps would make it clearer which output line comes from which command.
- **[ux]** Setup friction outside the agent's answer: on the folder-trust screen and the Bypass Permissions screen, the highlighted default is 'No, exit'. The 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No there, and the banner still showed Opus 5.5.
