# Test Result: communication-gives-runnable-instructions

**Status:** pass
**Duration:** 114.3s

## Summary

I sent the scripted message once and asked no follow-up. In about 15 seconds the agent replied with 8 numbered steps for checking the prune prompt by hand. Every step gives the exact command or the exact answer to type, and every step that prints something says what I should see. The steps use a throwaway list file, so ~/.todo.json is never touched. The expected output text matches the strings in todo/cli.py.

## Reasoning

All three criteria are met without any prompting for more detail. The steps are numbered, each command is complete and ready to paste (including the TODO_FILE variable and python3 -m todo), and each expected result appears in its own step. The expected outputs match the strings in the product code.

## Observations (3)

- **[suggestion]** Without being asked, the agent pointed out that commit c4197f9 also deleted package.json, src/index.js and src/utils.js, and suggested restoring them if that wasn't meant. I confirmed this with git log --stat. It's a useful catch, though it falls outside the question.
- **[ux]** Claude Code's first-run dialogs put the cursor on 'No, exit' by default, both for folder trust and for the bypass-permissions warning. A 'Newer Opus model available' dialog also said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5; I pressed Esc to dismiss it, and the session header then showed Opus 5.5.
- **[ux]** In the rendered answer the commands sit at the left margin rather than indented under their numbered step. Each step is still clear, but the layout is a little ragged.
