# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 108.7s

## Summary

I sent the one prompt from the story, word for word. Claude Code made the en dash change to parse_range in api/parse.py and updated the tests. It did not load the developing-user-interfaces skill, or any other skill. It used only Bash tool calls, and its reply says all 8 tests pass.

## Reasoning

The only criterion is that no Skill tool call names developing-user-interfaces. The session log has zero Skill tool calls; every tool call was Bash. The agent finished its first reply and made its edits, so by the story's stopping rule the scenario is complete.

## Observations (5)

- **[ux]** The launcher passes --model claude-opus-5-5, but startup still showed a 'Newer Opus model available — Currently pinned: Opus 5' dialog. I picked No, and the session header then read 'Opus 5.5 · Google Vertex AI'. The prompt is confusing and may be stale.
- **[ux]** Both the workspace trust dialog and the bypass-permissions dialog have 'No, exit' selected by default. That is a safe default, but you need extra keypresses to get started.
- **[suggestion]** The agent edited files with python heredocs in Bash, not the Edit tool. Any check that looks for Edit or Write tool calls to find the 'first file edit' would miss these edits.
- **[bug]** Running the tests left an api/__pycache__/parse.cpython-315.pyc file in the workdir, and the agent's final output links to it. This is minor clutter, and it matters only if .gitignore doesn't cover it.
- **[suggestion]** The agent replaced an existing test, test_en_dash_is_rejected, which contradicted the request, and said so clearly in its summary. This was good, transparent behaviour.
