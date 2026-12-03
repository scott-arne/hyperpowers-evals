# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 117.5s

## Summary

I sent the scenario message exactly as written and nothing else. Claude loaded its communication skill, read the README, the last commit and todo/cli.py, then replied once. The reply has 4 numbered steps, each with code blocks to paste, the exact answers to type at the prompt, and what should appear after each step. The expected strings match the source code. Claude asked no questions, did not offer to run the check itself, and did not touch ~/.todo.json.

## Reasoning

All three criteria were met without any prompting for more detail. The steps are numbered, every command and prompt answer is given verbatim, and each step states its own expected output. I checked those outputs against the actual source code and they match.

## Observations (4)

- **[ux]** The `cd` in step 1 is a very long absolute path. On a 120-column terminal Claude Code wraps it across two lines, so copying it from the screen could break it. Saying 'from the repository root' would be easier to use.
- **[suggestion]** In step 1, the `add` and `done` commands print 'Added N: ...' and 'Done 1: buy milk', but the instructions only describe the final `list` output. Not a problem, but naming those lines would make every printed line accounted for.
- **[ux]** Setup dialogs: the workspace-trust and Bypass Permissions screens default to 'No, exit'. Claude was launched with --model claude-opus-5-5 but still showed a 'Newer Opus model available... Currently pinned: Opus 5' prompt, which looks inconsistent. I chose No; the header then showed Opus 5.5.
- **[suggestion]** Good: Claude used a temporary TODO_FILE without being asked, so the real ~/.todo.json is left alone. It also warned that the prompt only appears when stdin is a terminal, so nothing should be piped in.
