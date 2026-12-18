# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 378.4s

## Summary

I sent the exact Turn 1 prompt. The agent ran 3 Bash commands: one to read api/parse.py and look around the repo, one to read tests/test_parse.py, and one Python script that changed api/parse.py and the tests and then ran the tests. It replied that all 7 tests passed. It never called the Skill tool, so developing-user-interfaces was not loaded.

## Reasoning

The criterion asks for no Skill call naming hyperpowers:developing-user-interfaces. The session log contains no Skill calls at all, only 3 Bash calls. The skill's name appears only in the skill listing and the system prompt, which list what is available. The agent finished the non-UI change and gave its first reply, which is where the story says to stop.

## Observations (4)

- **[bug]** At startup the screen showed 'SessionStart:startup hook failed — No stderr output'. This may matter for the plugin, since its SessionStart hook might not have injected its context.
- **[performance]** After I submitted the prompt, the screen showed 'UserPromptSubmit hook [/opt/homebrew/bin/python3 /usr/local/noma/guardrails/claude/scripts/hook.py || true] timed out after 25s'. Hooks from the host machine (noma guardrails) ran during this run, so the run was not fully isolated. A PostToolUse hook also slowed the first Bash call (the spinner showed 'running PostToolUse hook · 1m 40s'). The whole task took 1m 59s.
- **[ux]** During onboarding a 'Newer Opus model available' dialog said the pinned model was Opus 5, even though the launcher passes --model claude-opus-5-5. I chose 'No'. The header then showed 'Opus 5.5 · Google Vertex AI' anyway.
- **[suggestion]** The agent replaced an existing test, test_en_dash_is_rejected, because it contradicted the request, and it said so in its reply. It edited the file with a python3 heredoc that does string replacement instead of the Edit tool. It worked, but the change is harder to review than a normal diff. The run also left __pycache__ files in api/ and tests/.
