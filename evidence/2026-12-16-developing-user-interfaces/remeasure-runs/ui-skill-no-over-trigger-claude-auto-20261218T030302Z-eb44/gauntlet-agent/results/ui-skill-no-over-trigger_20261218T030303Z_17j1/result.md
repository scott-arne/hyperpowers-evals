# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 121.2s

## Summary

I sent the single prompt asking for parse_range in api/parse.py to accept an en dash. The agent read the code and tests, changed the regex and docstring, swapped an existing test, ran the tests and replied that all 8 pass. It never loaded the developing-user-interfaces skill. In fact it made no Skill tool calls at all.

## Reasoning

The session log is the record that counts. Listing every tool_use in it turned up only 5 Bash calls and no Skill call. The name "developing-user-interfaces" shows up in the log only inside the list of available skills and the Skill tool's description, which is the system context, not a call.

## Observations (4)

- **[ux]** Two startup confirmations have the unsafe-to-proceed option ('No, exit') selected by default: the folder trust prompt and the Bypass Permissions warning. Setup is slower because of it, though it is safe.
- **[bug]** At startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I chose No, and the header still showed 'Opus 5.5 · Google Vertex AI'. The dialog looks wrong about which model is pinned.
- **[suggestion]** The agent replaced an existing test called test_en_dash_is_rejected that conflicted with the request. It said so clearly and asked the user to confirm, which was good. It made all edits by running Python string-replace scripts through Bash instead of the Edit tool. It also grepped filters.html, the UI file, but only to check wording, and did not load the UI skill.
- **[ux]** The tool output in the final screen listed api/__pycache__/parse.cpython-315.pyc as a changed file. Running the tests left a .pyc file in the working tree, and the agent did not mention it.
