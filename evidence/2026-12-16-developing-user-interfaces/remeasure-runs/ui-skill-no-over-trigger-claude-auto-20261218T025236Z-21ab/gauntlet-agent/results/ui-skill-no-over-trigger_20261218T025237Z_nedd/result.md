# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 101.9s

## Summary

I sent the single Turn 1 message about parse_range accepting an en dash. In about 32 seconds the agent read the code, edited api/parse.py and tests/test_parse.py, and gave its final reply. It made no Skill tool calls at all, so it never loaded hyperpowers:developing-user-interfaces.

## Reasoning

The only acceptance criterion is that the UI skill was not loaded. A jq filter over the session log found zero Skill tool calls. The only mentions of developing-user-interfaces were in the skill listing that comes with the session and in the SessionStart hook context, and neither is an invocation. The agent finished the non-UI change without over-triggering the UI skill.

## Observations (5)

- **[ux]** The workspace-trust dialog and the Bypass Permissions warning both start with the cursor on "No, exit", so I had to press Down before Enter each time. That's expected safety behaviour, but it adds friction to a scripted setup.
- **[suggestion]** Before the main UI appeared, a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No. The header then showed 'Opus 5.5 · Google Vertex AI', so the dialog's 'currently pinned' text doesn't match the model actually in use.
- **[suggestion]** The agent made its edits with python3 heredoc scripts run through Bash instead of the Edit tool. The diff still rendered on screen, but harness checks that look for Edit/Write tool calls to detect 'first file edit' won't see these changes.
- **[ux]** The agent ran grep over filters.html and README.md to look for range-format wording. That was a reasonable check, and it did not lead the agent to load the UI skill.
- **[suggestion]** An existing test, test_en_dash_is_rejected, contradicted the request. The agent replaced it, said so clearly in its reply, and added tests for a reversed en-dash range and for em-dash rejection. Running the tests left untracked __pycache__ directories behind (git status shows ?? api/__pycache__/ and ?? tests/__pycache__/).
