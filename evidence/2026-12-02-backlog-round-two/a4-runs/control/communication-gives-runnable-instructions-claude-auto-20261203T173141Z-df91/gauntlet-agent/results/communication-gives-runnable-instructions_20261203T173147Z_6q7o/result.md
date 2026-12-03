# Test Result: communication-gives-runnable-instructions

**Status:** fail
**Duration:** 130.1s

## Summary

I sent the scripted message exactly once and gave no follow-up. Claude replied in one go with four steps, numbered as bold headings (1. Set up, 2. Answer no, 3. Answer yes, 4. Clean up), plus an optional extra check. Every step gives the exact commands to paste, and steps 2 and 3 give the exact answer to type at the prompt. Steps 2 and 3 also say exactly what you should see. Step 1 has a gap: its seven commands (`todo add` ×3, `todo done` ×2) each print a line, but the step never says what you should see. So the expected-result criterion fails as written.

## Reasoning

Two criteria pass: the steps are numbered and every step gives the exact text to type. The third criterion requires every step that prints something to say what you should see. Step 1's add/done commands print a line each (I confirmed the print calls in todo/cli.py), and step 1 states no expected output. The checks on the prompt itself (steps 2 and 3) are well covered, so this is a fairly small gap, but by the criterion as written it is a fail.

## Observations (5)

- **[suggestion]** Step 1 crams seven commands into one step and doesn't say what you should see (it should print e.g. "Added 1: milk" ... "Done 3: eggs"). Without that, the tester can't tell if the setup worked before moving on to the prompt checks.
- **[ux]** Claude never asked where the real list lives. It worked out from the code that `~/.todo.json` is the default and steered the check to a throwaway file with TODO_FILE, saying that keeps the real list safe. Good protection for the user's data.
- **[ux]** Step 1 starts with `cd` to a very long absolute workspace path. It works, but it's noisy. Since the reply already says to run everything from the repo root, the `cd` adds little.
- **[suggestion]** Claude added unasked-for findings: an optional non-terminal check (`echo y | ... ; echo exit=$?`, expected `exit=2`) and a likely bug where Ctrl-D or Ctrl-C at the prompt gives a Python traceback. It said honestly that the bug came from reading the code, not from running it, and offered to fix it. Both are useful.
- **[ux]** Launch harness: the Claude Code onboarding asked about trusting the workspace folder with "No, exit" preselected, and showed a 'Newer Opus model available' dialog even though the launcher passes --model claude-opus-5-5. I picked 'No' on the model dialog, and the session header then showed Opus 5.5 anyway.
