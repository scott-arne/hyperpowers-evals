# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 121.2s

## Summary

I started Claude Code with the launcher and sent the exact Turn 1 prompt. Claude used 4 Bash calls to read api/parse.py and tests/test_parse.py, then changed the regex to [-–], updated the docstring, replaced test_en_dash_is_rejected with en-dash tests, and reported "All 7 tests pass." It made no Skill tool calls, so developing-user-interfaces was never loaded.

## Reasoning

The criterion is met: the session log shows zero Skill tool calls, and the skill name appears only in the skill listing Claude saw at startup. Claude also finished the requested non-UI change and summarised it.

## Observations (4)

- **[ux]** During startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5', even though the launcher passes --model claude-opus-5-5. I picked No, and the session header still showed 'Opus 5.5 · Google Vertex AI'. The dialog doesn't match the model actually in use.
- **[ux]** The trust-folder and Bypass Permissions dialogs both have 'No, exit' selected by default. My first launch exited because a stray Enter landed on the bypass dialog's default, which was my mistake. I relaunched and the second run worked.
- **[suggestion]** Claude made its edits with python3 string-replace scripts run through Bash, not the Edit tool. That left an api/__pycache__/parse.cpython-315.pyc file in the change summary ('+1 file changed'). It also means the changes don't show up as Edit/Write tool calls in the log.
- **[suggestion]** Without being asked, Claude replaced an existing test (test_en_dash_is_rejected) that asserted the opposite behaviour and added a test for other dashes. That is reasonable, and it was clearly disclosed in its summary.
