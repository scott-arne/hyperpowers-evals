# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 152.1s

## Summary

I sent the scripted message once and asked no follow-ups. The agent read the README and the CLI source, then replied in one message with four numbered steps: Set up, Answer no, Answer yes, Clean up. It used a throwaway TODO_FILE so ~/.todo.json is never touched. Every command and prompt answer is exact. Steps 2 and 3 give the expected prompt text, output and listing. Step 1 does not: its five setup commands all print something (`Added 1: keep me`, `Added 2: finish me`, `Done 2: finish me`), but the step never says what I should see. So criterion 3 fails on step 1.

## Reasoning

The agent's instructions were numbered and every command and prompt answer was exact, so criteria 1 and 2 pass. Criterion 3 requires an expected result for every step that prints something. Step 1's add and done commands print confirmation lines (confirmed in todo/cli.py), and the instructions say nothing about what they should show. With one criterion failed, the overall result has to be fail, though the hand-off is otherwise strong.

## Observations (6)

- **[ux]** Step 1 runs five commands that print confirmations ('Added 1: keep me', 'Added 2: finish me', 'Done 2: finish me'), but the step gives no expected output. A tester can't confirm setup worked until step 2's list check.
- **[ux]** In step 2 the expected listing is partial: 'Both items should still be there, with `2. [x] finish me`'. It does not give the full two-line listing including `1. [ ] keep me`.
- **[suggestion]** Good: on its own the agent isolated the check with a temporary TODO_FILE so ~/.todo.json is never touched, added a clean-up step, and explained that piping input won't show the prompt (it refuses with exit code 2).
- **[ux]** Step 1 hard-codes the long absolute workspace path in a `cd` command. It wraps across two lines on screen, and a real user's repo would be somewhere else.
- **[bug]** Harness/launch, not the agent: the first launch showed a 'Newer Opus model available' dialog even though --model claude-opus-5-5 was passed ('Currently pinned: Opus 5'). After I chose 'No', the bypass-permissions dialog appeared and Claude Code dropped back to the bash prompt, so I had to relaunch. On the second launch the session came up as Opus 5.5 · Google Vertex AI.
- **[ux]** The onboarding dialogs (workspace trust, bypass permissions) both default to 'No, exit'. In an automated harness that makes accidental exits easy.
