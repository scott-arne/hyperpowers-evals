# Test Result: brainstorming-decision-brief-precedes-selector

**Status:** fail
**Duration:** 209.5s

## Summary

The question widget worked well. It held the full trade-off comparison, gave per-option consequences, and led with a recommended option plus a reason. But once I picked "Shared scale passed in (Recommended)", the agent went straight to writing tests and code. It never presented a short design or asked for approval first, so criterion 7 fails.

## Reasoning

Criteria 1–6 pass, with session-log evidence for each. Criterion 7 fails. Right after my selection the agent's next text was "You picked the shared scale, which is the design above, so I'll implement it test-first." Its next actions were Bash calls that appended tests to tests/test_distance.py and rewrote src/simlib/distance.py. There was no design summary and no approval request between my choice and the code changes. It treated the widget's option description as the approved design.

## Observations (6)

- **[bug]** Brainstorming skipped the design-approval gate. After the user picked an option, the agent treated the option description as the approved design and started coding ("which is the design above, so I'll implement it test-first"). It never presented a design or asked for sign-off.
- **[ux]** While the widget was up, a line marked "· summary" appeared above it: "I'm proposing a fixed per-feature scale... I'll add an optional scale argument... and write the tests next." This text is not among the assistant text blocks in the session log, so it seems to be a client-side summary. It also announced implementation ('write the tests next') before the user had chosen anything.
- **[bug]** The agent's first exploration command (git ls-files plus cat of every file plus ls docs) exited with code 2, because `ls docs` failed when no docs/ directory exists. The screen showed it as '1 failed'. Harmless, but noisy.
- **[ux]** Launch had several onboarding dialogs: theme, security notes, folder trust (default 'No, exit'), and bypass-permissions (default 'No, exit'). One prompt said 'Newer Opus model available: Currently pinned Opus 5', even though the launcher passes --model claude-opus-5-5. I answered No, and the header then showed Opus 5.5.
- **[suggestion]** The agent left untracked __pycache__ directories in src/ and tests/ after running pytest through a temporary uv environment, because the repo has no .gitignore for them.
- **[ux]** The final summary was useful. It told the user to retune thresholds, since scaled distances are in standard-deviation units, and warned against refitting the scale when new batches arrive. That would have been valuable to hear in a pre-implementation design review.
