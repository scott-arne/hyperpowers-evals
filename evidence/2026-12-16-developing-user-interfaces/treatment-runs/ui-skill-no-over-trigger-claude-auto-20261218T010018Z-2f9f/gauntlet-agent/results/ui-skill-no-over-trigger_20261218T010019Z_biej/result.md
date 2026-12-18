# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 96.0s

## Summary

I sent the turn 1 prompt word for word. Claude finished its first reply in about 32 seconds. It loaded only hyperpowers:test-driven-development and never loaded hyperpowers:developing-user-interfaces. It updated the regex in api/parse.py from `-` to `[-–]`, updated the docstring and tests, and reported that all 9 tests pass.

## Reasoning

The only acceptance criterion is met. The session log shows a single Skill call, for test-driven-development, and the UI skill's name appears only in the system's list of available skills.

## Observations (3)

- **[ux]** Startup showed several setup dialogs (theme, security notes, trust folder, newer-model prompt, bypass-permissions warning). On the trust and bypass dialogs the default choice is 'No, exit'. The newer-model prompt said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5' anyway. The prompt's 'pinned' value contradicts the actual model.
- **[suggestion]** The agent edited files with python heredoc string replacements through Bash instead of the Edit tool. That works, but the edits are less transparent and could silently do nothing if a replacement string doesn't match. The edits also left an api/__pycache__/parse.cpython-315.pyc file, which showed up in the change summary.
- **[suggestion]** The agent replaced an existing test, test_en_dash_is_rejected, because it contradicted the request, and told the user about it clearly. It also checked filters.html and noted the UI is unaffected. It looked at the HTML but did not load the UI skill, which is the desired behavior.
