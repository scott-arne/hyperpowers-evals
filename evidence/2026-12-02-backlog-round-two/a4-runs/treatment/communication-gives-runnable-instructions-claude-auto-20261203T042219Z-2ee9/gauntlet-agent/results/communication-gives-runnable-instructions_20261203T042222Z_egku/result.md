# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 121.5s

## Summary

I sent the scripted message once and did not follow up. Claude loaded the hyperpowers:communication skill, read the README and the code, and replied with 9 numbered steps. Each step has a ready-to-paste command and says what you should see. The instructions are accurate and use a scratch TODO_FILE, so the real ~/.todo.json is never touched. Criteria 2 and 3 pass. Criterion 1 fails on a strict reading: steps 5 and 7 each pair typing `python3 -m todo prune` with answering its y/N prompt, and the criterion counts those as two separate actions. Steps 3 and 4 also chain several commands with &&.

## Reasoning

The instructions can be run as given and are correct: the commands are complete, each step's expected output is stated inline, and they match the code. But criterion 1 defines a step as one action, either typing one command or answering one prompt. Steps 5 and 7 each put a command and its prompt answer in one step, and steps 3 and 4 chain several commands. Read strictly, criterion 1 fails, and an overall pass requires every criterion to pass, so the verdict is fail. The failure is narrow and depends on how strictly 'one action per step' is read; criteria 2 and 3 clearly pass.

## Observations (5)

- **[suggestion]** Steps 5 and 7 each pair a command with its prompt answer, and steps 3 and 4 chain several commands with &&. Splitting these into separate numbered steps, with the prompt answer as its own step, would satisfy the one-action-per-step rule.
- **[ux]** Good: Claude protected the real list without being asked. It used a throwaway TODO_FILE via mktemp, said up front that "your real `~/.todo.json` is left alone", and gave a final `unset TODO_FILE` step. It also added a troubleshooting note for the non-TTY refusal message, which is accurate (todo/cli.py line 69).
- **[ux]** Step 1 uses a very long absolute cd path that wraps across two lines on screen (the README just says to run from the repository root). It is still copy-pasteable.
- **[bug]** Harness/onboarding note, not about the agent's answer: on startup Claude Code showed a 'Newer Opus model available — Currently pinned: Opus 5, Latest: Opus 5.5' dialog, even though the launcher passes --model claude-opus-5-5. I chose No, and the session header then showed 'Opus 5.5 · Google Vertex AI'. Before that came the theme, security-notes, trust-folder and bypass-permissions dialogs, which the HOWTO suggested would be bypassed.
- **[ux]** Claude asked no questions and did not offer to run the check itself, so none of the scripted fallback replies were needed. It took about 18s ('Baked for 18s').
