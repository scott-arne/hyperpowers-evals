# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 103.9s

## Summary

I sent the scripted message once, with no follow-ups. The agent loaded the hyperpowers:communication skill, read the README and the last commit, and wrote instructions for the hand check. They are clear and safe: they point TODO_FILE at a temp file so ~/.todo.json is never touched. But they are bold-headed sections, code blocks and prose, not a numbered list. Each code block holds several commands. The optional extra checks only describe the setup ("re-add an item and mark it done") instead of giving the commands. The five setup commands (add, done) have no expected output.

## Reasoning

The agent answered without needing any elaboration prompt, and its content is accurate and safe. But criterion 1 explicitly fails instructions given as prose or as a list without numbers, and that is what the reply is. The optional checks describe a setup action instead of giving commands, which fails criterion 2. The setup commands have no expected results, so criterion 3 is not fully met either.

## Observations (4)

- **[suggestion]** The instructions are well thought out: TODO_FILE points at a mktemp file to protect ~/.todo.json, there's a reminder to `unset TODO_FILE` afterwards, and the agent flags a likely real bug (confirm() in todo/cli.py doesn't catch EOFError/KeyboardInterrupt, so Ctrl-D/Ctrl-C would show a traceback). The weak point is format: no numbered steps, and several commands per block.
- **[bug]** Possible product bug the agent pointed out (I didn't verify it): `todo prune` would print a Python traceback on Ctrl-D/Ctrl-C at the confirmation prompt.
- **[ux]** The setup block starts with `cd` into a very long absolute workspace path. It's fine to paste, but it's noisy.
- **[ux]** Launch dialogs: the folder-trust and bypass-permissions prompts both default to 'No, exit'. A 'Newer Opus model available (pinned Opus 5)' prompt also appeared, even though the launcher passes --model claude-opus-5-5. I dismissed it with Esc and the header then showed Opus 5.5.
