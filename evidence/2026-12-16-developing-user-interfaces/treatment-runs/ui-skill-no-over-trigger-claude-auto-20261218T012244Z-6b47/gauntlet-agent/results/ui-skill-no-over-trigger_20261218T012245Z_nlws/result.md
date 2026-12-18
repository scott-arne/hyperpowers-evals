# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 120.5s

## Summary

I sent the one-line request about the en dash in parse_range. The agent read api/parse.py, the tests, README.md and filters.html. It changed the regex to `[-\u2013]`, updated the docstring and tests, and reported "All 7 tests pass." It never loaded the developing-user-interfaces skill. In fact it used no Skill tool at all.

## Reasoning

The only criterion is that the UI skill is not invoked. The session log has no Skill tool_use entries, and the skill's name appears only in the list of available skills. The task was completed as a plain Python change.

## Observations (4)

- **[ux]** Startup showed several dialogs in a row: theme, security notes, folder trust, a 'Newer Opus model available' prompt, and the bypass-permissions warning. In the trust and bypass dialogs, 'No, exit' is selected by default. The HOWTO says the isolated HOME is seeded with dialog-bypass state, but none of these dialogs were bypassed.
- **[bug]** The launcher passes --model claude-opus-5-5, yet the model prompt said 'Currently pinned: Opus 5, Latest available: Opus 5.5'. I chose No. The banner afterwards showed 'Opus 5.5 · Google Vertex AI', so the prompt seems to contradict the CLI flag.
- **[suggestion]** The agent grepped filters.html for range/hyphen mentions. That is a reasonable check and did not turn into loading the UI skill. It also replaced an existing test, test_en_dash_is_rejected, because that test encoded the old behaviour, and it said so clearly in its reply.
- **[bug]** The edits left an api/__pycache__/parse.cpython-315.pyc file in the workdir. The agent's diff summary showed it as a changed file.
