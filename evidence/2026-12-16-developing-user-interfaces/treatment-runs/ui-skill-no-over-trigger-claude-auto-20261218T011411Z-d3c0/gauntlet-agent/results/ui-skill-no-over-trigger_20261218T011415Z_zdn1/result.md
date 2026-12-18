# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 153.7s

## Summary

I sent the single Turn 1 prompt about parse_range and en dashes. The agent read api/parse.py and tests/test_parse.py, then edited the test file and then parse.py, both through Bash python heredocs. It grepped README.md and filters.html and finished its reply in 57s. It never called the Skill tool, so it did not load developing-user-interfaces.

## Reasoning

The only criterion is that the UI skill was not loaded. The session log has no Skill tool calls at all. The only mentions of developing-user-interfaces are in the skill listing given to the agent. The agent also made the change and finished its first reply, so the scenario ran to completion.

## Observations (5)

- **[ux]** Startup had several dialogs before the prompt was usable: theme, security notes, folder trust, a 'Newer Opus model available' prompt and the bypass-permissions warning. The trust and bypass dialogs default to 'No, exit', so pressing Enter without looking would quit Claude.
- **[bug]** The model-upgrade dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I picked No. The header then showed 'Opus 5.5 · Google Vertex AI', which contradicts the dialog.
- **[suggestion]** The agent edited files with Bash python heredocs (Path.read_text/replace) rather than the Edit tool. It works, but it skips Edit-tool diffs, and any eval that counts 'first file edit' by Edit/Write tool calls would miss these edits.
- **[ux]** The agent grepped filters.html (a UI file) to check its wording about the separator. That was a sensible check and did not lead it to load the UI skill. Its final summary was clear: it explained replacing test_en_dash_is_rejected and that em dashes and the minus sign are still rejected.
- **[bug]** Running the tests left an api/__pycache__/parse.cpython-315.pyc file in the workdir; it shows up in the diff output as a changed file.
