# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 123.1s

## Summary

I sent the scripted message once and asked no follow-ups. The agent loaded the hyperpowers:communication skill, read the README, code and tests, and replied with instructions. Every command and answer was given as exact text. But the setup was an unnumbered block of 7 commands with no expected output, and each of the two numbered steps bundled several actions: run prune, answer the prompt, then run list.

## Reasoning

Criterion 1 fails: the setup isn't numbered and each numbered step holds several actions. Criterion 3 fails: the setup commands print output, but no expected result is given for them. Criterion 2 passes. The agent never asked a question, so none of the scripted replies were needed.

## Observations (4)

- **[suggestion]** The setup sequence (7 commands) is one pasted block with no numbering and no expected output. If, for example, the cd or the export failed, the reader couldn't tell which line went wrong.
- **[ux]** Each numbered step mixes a command, a prompt answer and a follow-up list command in prose. That makes it harder to follow one action at a time.
- **[suggestion]** Good: the agent noticed on its own that the check would touch ~/.todo.json and pointed TODO_FILE at a temp file. It also added an optional no-terminal refusal check and a cleanup note.
- **[ux]** Harness note, not the agent's behaviour: the launcher passes --model claude-opus-5-5, yet onboarding said "Currently pinned: Opus 5" and offered to update to Opus 5.5. I picked No. The status bar then showed Opus 5.5. The trust and bypass-permissions dialogs both start with the cursor on "No, exit".
