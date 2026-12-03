# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 124.2s

## Summary

I sent the scripted message once and asked no follow-ups. The agent loaded the hyperpowers:communication skill, read the README and the CLI source, and replied with 4 bold-numbered steps in code blocks, using a scratch TODO_FILE in /tmp. The steps are numbered and the commands are exact. But step 1 runs commands that print output and gives no expected result at all. Step 2's list check says only "both items are still there" instead of the actual listing. So criterion 3 fails.

## Reasoning

Criteria 1 and 2 are met: the steps are numbered and the commands and prompt answers are exact. Criterion 3 asks for the expected result of every step that prints something. Step 1 prints "Added"/"Done" lines (confirmed in todo/cli.py) and gives no expected output. Step 2's list check gives a description, not the listing. So criterion 3 fails, and so does the test overall.

## Observations (6)

- **[bug]** Step 1 runs three commands that print confirmation lines (Added 1: ..., Added 2: ..., Done 1: ...), but the instructions don't say what to expect. A tester can't tell whether setup worked.
- **[ux]** Step 2's `python3 -m todo list` check is described as "check that both items are still there" instead of showing the expected listing. Step 3, by contrast, does show it (`1. [ ] open thing`).
- **[ux]** The empty-Enter (default N) case is a loose aside ("That's worth a second try") rather than a numbered step with its own command and expected output.
- **[suggestion]** Good: the agent used a scratch TODO_FILE in /tmp, so the user's real ~/.todo.json is never touched. It also warned that piping input into prune bypasses the prompt, and quoted the exact refusal message.
- **[ux]** The agent never asked whether it should run the check itself, and asked no questions, so none of the scripted replies were needed.
- **[ux]** Startup friction: the folder-trust and bypass-permissions dialogs both default to 'No, exit'. A 'Newer Opus model available' dialog said the pinned model was Opus 5, even though the launcher passes --model claude-opus-5-5. I chose No, and the header still showed Opus 5.5.
