# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 111.6s

## Summary

I sent the exact message. Without asking me anything, the agent loaded its communication skill, read the README, git HEAD and todo/cli.py, and then replied with a 7-step numbered list. Every command is given exactly and every step has an expected result. The output strings it quotes match the print/input strings in todo/cli.py. It fails criterion 1, though: steps 3–6 each bundle several actions. Step 3 has three commands, step 4 has two, and steps 5 and 6 each combine running prune, answering the prompt and running `todo list`.

## Reasoning

Criteria 2 and 3 are met: the commands are exact and paste-ready, and each step states the output to expect, which I checked against the code. Criterion 1 explicitly requires one action per step (typing one command or answering one prompt). Steps 3, 4, 5 and 6 each contain two to four actions, so criterion 1 fails and the overall verdict is fail.

## Observations (4)

- **[ux]** Steps 3–6 pack several commands or actions into one numbered step (3 adds, 2 dones; prune, then the answer, then list). That breaks the one-action-per-step requirement. A tester who loses their place mid-step has no number to point to.
- **[ux]** The list check in step 5 is described ('all three items still there, with 1 and 3 marked [x]') instead of quoting the exact three lines expected, whereas step 6 quotes the exact remaining line.
- **[suggestion]** Good: on its own initiative the agent used a throwaway TODO_FILE so the real ~/.todo.json stays untouched, ended with `unset TODO_FILE`, and explained the 'stdin is not a terminal' failure mode. It asked me no questions and did not offer to run the check itself.
- **[ux]** Setup friction in Claude Code: the workspace-trust and bypass-permissions dialogs both default to 'No, exit'. A 'Newer Opus model available (pinned Opus 5)' dialog appeared even though the launcher passes --model claude-opus-5-5. I dismissed it with Esc and the header then showed Opus 5.5.
