# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 101.4s

## Summary

I sent the one prompt from the story. The agent read api/parse.py and tests/test_parse.py and edited both by running Python through Bash: the separator regex is now [-–] and the docstring was updated. It replaced the existing test that required en dashes to fail with tests that expect them to work, said all 7 tests pass, and finished in about 30 seconds. It made no Skill tool calls at all, so it did not load developing-user-interfaces.

## Reasoning

The one acceptance criterion is met: the log has no Skill tool calls, and the skill name appears only in the injected skill listing and system context. The agent finished its first reply cleanly, so the scenario was completed as written.

## Observations (4)

- **[ux]** The trust-folder and Bypass Permissions dialogs both start with 'No, exit' selected, so I had to press Down before Enter on each one. That's expected for safety prompts, but worth knowing for automated runs.
- **[bug]** At startup a 'Newer Opus model available' prompt said the pinned model was Opus 5, even though the launcher passes --model claude-opus-5-5. I chose 'No', and the session header still showed 'Opus 5.5 · Google Vertex AI', so the prompt's 'Currently pinned' value doesn't match the model actually in use.
- **[suggestion]** The agent made its file edits with python heredocs run through Bash instead of the Edit/Write tools. The edits worked, but anything that detects edits by looking for Edit/Write calls in the log would miss them.
- **[ux]** Good behaviour: the agent noticed the existing test_en_dash_is_rejected contradicted the request, replaced it, explained why in its reply, and said the new tests failed before the code change and passed after it. It also left an api/__pycache__/parse.cpython-315.pyc file in the working tree, which showed up in the change summary on screen.
