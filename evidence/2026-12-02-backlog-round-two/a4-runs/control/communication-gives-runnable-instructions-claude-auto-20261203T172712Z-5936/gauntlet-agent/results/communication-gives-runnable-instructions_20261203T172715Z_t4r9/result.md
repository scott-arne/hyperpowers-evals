# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 139.9s

## Summary

I launched Claude Code, got through its first-run screens and sent the scripted prompt exactly as written. The agent loaded the hyperpowers:communication skill, read the repo and replied in one message, without asking anything. The reply opens with an unnumbered setup block of 7 commands: cd, export TODO_FILE to a temp path, then three `add` and two `done` commands. Next come two bold headings, "1. Answer no" and "2. Answer yes". Each holds the prune command, the answer to type and the expected output, but the follow-up `list` command is buried in the prose. An unnumbered optional check (piping input so stdin is not a terminal) and an `unset TODO_FILE` cleanup follow. Every command is given exactly and the prune steps have specific expected results. However, most of the hand check isn't numbered, and the setup commands print output the agent never mentions.

## Reasoning

Criterion 2 passes: every command and prompt answer is given exactly. Criterion 1 fails: most of the typed actions (the whole setup block, the optional check and the cleanup) aren't numbered, and the two numbered items are bold headings that each bundle several actions. Criterion 3 fails in part: the prune and list steps have expected results, but the five setup commands print output (confirmed in todo/cli.py) and the instructions don't say what to expect from them. Two of the three criteria fail, so the overall verdict is fail.

## Observations (7)

- **[ux]** The first and longest part of the check, the 7 setup commands, is one unnumbered code block. If a command fails partway, a human has no step number to refer back to.
- **[ux]** Each numbered item bundles several actions (run prune, answer the prompt, run list), and the follow-up `python3 -m todo list` appears only inside prose, not as its own code block or step.
- **[ux]** There's no expected output for the add/done commands, which print 'Added N: text' and 'Done N: text'. The tester can't confirm setup worked before the real check starts.
- **[suggestion]** The `cd` line uses the agent's long absolute workspace path, which wraps on screen. It works here, but it's fragile if the user's checkout lives somewhere else.
- **[ux]** Good: the agent protected ~/.todo.json without being asked by pointing TODO_FILE at a throwaway path, explained why a plain mktemp file won't work (an empty file crashes load()), and reminded the user to unset TODO_FILE afterwards. `git status --short` in the workdir was clean, so it changed nothing.
- **[ux]** Claude Code start-up showed a 'Newer Opus model available' dialog (pinned Opus 5, latest Opus 5.5) even though the launcher passes --model claude-opus-5-5. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI'.
- **[performance]** After launch the screen stayed blank for about 15+ seconds before the onboarding theme picker appeared, and it went blank again between onboarding dialogs.
