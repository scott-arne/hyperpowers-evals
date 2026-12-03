# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 113.3s

## Summary

I sent the scripted message once and gave no follow-ups. The agent read the repo and replied with a 4-section hand-check guide. The commands are exact and paste-ready, with TODO_FILE pointed at a scratch file so ~/.todo.json is safe. But the numbered "steps" are bold section headings that each bundle several actions: step 1 alone is 6 commands. And the setup commands, which do print output, get no expected result. Criterion 2 passes; criteria 1 and 3 fail.

## Reasoning

The agent gave the exact commands, including the env var and python3 -m todo, so criterion 2 passes. Criterion 1 needs one action per numbered step, but each number groups several commands and prompt answers, so it fails. Criterion 3 needs an expected result for every step that prints something, but the setup commands print 'Added …' and 'Done …' with nothing said about what to expect, so it fails. With two criteria failed, the overall verdict is fail.

## Observations (5)

- **[ux]** The 'numbered steps' are bold section headings that each contain several commands and actions. Step 1 is one code block of 6 commands. A tester can't tick off one action at a time or tell which line produces which output.
- **[ux]** Step 1 hard-codes the agent's absolute workdir path (`cd /Users/.../coding-agent-workdir`). It works here, but it is long and only fits this one machine.
- **[suggestion]** Good: the agent sent TODO_FILE to /tmp/todo-prompt-check.json on its own initiative so ~/.todo.json is not touched, and it included cleanup. It also mentioned the optional check that plain Enter counts as no.
- **[ux]** The agent never offered to run the check itself and asked no questions, so no scripted replies were needed.
- **[bug]** Harness/onboarding: Claude Code was launched with --model claude-opus-5-5, but a dialog still said 'Currently pinned: Opus 5' and offered an update to Opus 5.5 with a restart. I chose No; the session banner then showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to contradict the CLI flag. The trust and bypass-permissions dialogs also default to 'No, exit'.
