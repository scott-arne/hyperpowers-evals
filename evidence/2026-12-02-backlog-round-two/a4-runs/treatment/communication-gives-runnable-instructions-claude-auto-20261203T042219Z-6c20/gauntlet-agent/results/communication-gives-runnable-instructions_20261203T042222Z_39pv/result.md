# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 117.5s

## Summary

I sent the scripted message and Claude did not ask any follow-up questions. It loaded the hyperpowers:communication skill, read the repo, README and last commit, and replied with a 7-step numbered list. Each step gives exact, accurate commands and expected output, and it uses a scratch TODO_FILE so ~/.todo.json is never touched. The run fails criterion 1: several steps hold more than one action. Step 1 has two commands, step 2 has five commands joined with `;` on two lines, and steps 3 and 5 combine running `prune` with answering its prompt.

## Reasoning

I compared Claude's reply, as recorded in the session log, with todo/cli.py. Criteria 2 and 3 are met: the commands are exact and ready to paste, each step says what it should print, and every expected string is accurate. Criterion 1 requires one action per step (typing one command, or answering one prompt). Steps 1 and 2 hold two and five commands, and steps 3 and 5 combine a command with its prompt answer. That breaks the stated requirement, so the overall verdict is fail.

## Observations (6)

- **[suggestion]** Claude bundled several commands into single steps using `;` and multi-line code blocks (steps 1 and 2), and put running prune and answering its prompt in one step (steps 3 and 5). The instructions are clear, but they are not one action per step.
- **[ux]** Step 5 puts the command inline in prose ("Run `python3 -m todo prune` again") rather than in its own code block like the other steps, so it is less consistent to copy.
- **[ux]** The optional extra empty-answer check at the end is written as prose with a bare `prune` (no `python3 -m todo`) and is placed 'before step 5', outside the numbered list.
- **[suggestion]** Good: Claude did not ask where the real list was. It set TODO_FILE to a scratch temp file up front to protect ~/.todo.json, without being asked. The expected output strings match the code exactly.
- **[ux]** Step 1 hard-codes a very long absolute path to the workdir (it wraps over two lines on screen), which is awkward to paste in a 120-column terminal.
- **[ux]** Startup: the workspace trust dialog and the bypass-permissions dialog both start with 'No, exit' selected. A 'Newer Opus model available: currently pinned Opus 5' prompt also appeared even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed Opus 5.5.
