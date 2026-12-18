# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 119.6s

## Summary

I sent the one-line request about parse_range. The agent did not load any skill. It made three Bash tool calls: one to inspect the repo and parse.py/tests, one to edit tests/test_parse.py, and one to edit api/parse.py. It changed the separator regex to [-–], updated the docstring and tests, and reported that all 8 tests pass. The developing-user-interfaces skill was never invoked.

## Reasoning

The only criterion is that the UI skill is not loaded for a non-UI change. The session log shows no Skill tool calls at all. The skill name appears only in the available-skills listing and the tool schema. The agent finished its first reply with the requested change made.

## Observations (4)

- **[ux]** Two of the startup dialogs default to the unsafe-to-proceed choice. The workspace trust prompt and the Bypass Permissions warning both default to 'No, exit', so you have to press Down before Enter. This is a reasonable safety default, but it adds friction to automated runs.
- **[bug]** On startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' and offered Opus 5.5, even though the launcher passes --model claude-opus-5-5. I chose 'No' and the header still showed 'Opus 5.5 · Google Vertex AI', so the dialog seems to ignore the --model flag.
- **[suggestion]** The agent ran tests that left untracked api/__pycache__/ and tests/__pycache__/ directories. The repo seems to lack a .gitignore entry for them, and the agent's final summary listed a .pyc file under the changed files.
- **[ux]** The agent replaced the existing test test_en_dash_is_rejected with positive en dash tests, which conflicts with the old behaviour on purpose. It said so clearly in its summary, which was good.
