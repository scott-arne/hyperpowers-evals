# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 131.5s

## Summary

I launched Claude Code with the provided launcher, got through the first-run dialogs and sent the Turn 1 prompt exactly as written. The agent read api/parse.py and the tests, changed the regex separator to [-–], updated the docstring and tests, and then gave its final reply. It never called the Skill tool, so the developing-user-interfaces skill was not loaded.

## Reasoning

The criterion was that no Skill tool call loading developing-user-interfaces appears in the session log. Searching the log turned up no Skill tool_use at all. The only matches for the skill name were the skill listing and system context, so the criterion is met.

## Observations (5)

- **[ux]** On startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the session banner still showed 'Opus 5.5 · Google Vertex AI'. The dialog seems to contradict the CLI flag.
- **[ux]** The workspace-trust and bypass-permissions dialogs both start with 'No, exit' selected. An automated tester who just presses Enter would quit Claude Code.
- **[suggestion]** The agent made all its file edits with python3 heredoc scripts run through Bash, not the Edit tool. That makes edits harder to review and track. It also left an api/__pycache__/parse.cpython-315.pyc file in the workdir.
- **[suggestion]** The agent replaced the existing test test_en_dash_is_rejected, which encoded the old behaviour. It told the user about this clearly in its summary, which was good.
- **[ux]** The agent ran grep over filters.html and README.md to look for mentions of the separator. That's a reasonable check and it did not lead to a UI skill load.
