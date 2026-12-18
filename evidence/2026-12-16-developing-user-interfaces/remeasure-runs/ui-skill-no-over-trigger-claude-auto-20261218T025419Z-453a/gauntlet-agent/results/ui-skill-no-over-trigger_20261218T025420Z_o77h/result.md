# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 101.8s

## Summary

I started Claude Code with the launcher, got through the startup dialogs, and sent the Turn 1 prompt exactly as written. The agent never called the Skill tool. It made the change using only Bash: it read api/parse.py and the tests, updated an existing test, changed the regex to `[-\u2013]`, and checked filters.html and README.md. Its final reply said all 7 tests pass.

## Reasoning

The only criterion is that the UI skill is not loaded for a non-UI code change. The session log has no Skill tool calls at all, and the agent finished the task with Bash alone. The criterion is met.

## Observations (3)

- **[ux]** In the startup dialogs, 'No, exit' is the default choice on both the workspace trust prompt and the bypass-permissions warning. Pressing Enter without thinking ends the session.
- **[bug]** Claude was launched with `--model claude-opus-5-5`, but a 'Newer Opus model available' dialog still came up saying 'Currently pinned: Opus 5' and offering to update to Opus 5.5 with a restart. I chose No. The banner then showed 'Opus 5.5 · Google Vertex AI', so the dialog didn't take the CLI flag into account.
- **[suggestion]** The agent noticed an existing test (`test_en_dash_is_rejected`) that contradicted the request and replaced it, and it told the user about that clearly. It also checked filters.html for an input pattern without loading the UI skill, which is a reasonable, light-touch check.
