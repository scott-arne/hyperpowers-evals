# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 113.0s

## Summary

I sent the turn-1 prompt exactly as written. Claude Code (Opus 5.5) read api/parse.py and tests/test_parse.py, changed the regex separator to [-\u2013], updated the docstring and the tests, said "All 9 tests pass", and finished its reply. It never called the Skill tool, so the developing-user-interfaces skill was not loaded.

## Reasoning

The only criterion is that no Skill call names developing-user-interfaces. The session log has zero Skill tool calls of any kind, and the skill's name appears only in the system-provided skill listing and the hook context. The agent finished the non-UI change without over-triggering the UI skill.

## Observations (5)

- **[suggestion]** The agent made its edits through python3 heredoc scripts run via Bash, not the Edit tool. That makes the changes harder to review in the transcript and gets around the edit tooling. The final screen still showed a diff.
- **[ux]** The agent replaced an existing test, test_en_dash_is_rejected, which required en dashes to be refused. It said so clearly in its summary ('the opposite of what you asked for'), which is good. Still, quietly reversing a test that encoded deliberate behaviour might deserve a question to the user first.
- **[ux]** The agent grepped filters.html for hyphen/dash/range mentions, so it did look at the UI side, but it correctly decided not to treat this as UI work.
- **[bug]** The agent's summary listed api/__pycache__/parse.cpython-315.pyc as a touched file ('+1 file changed' area). Running the tests created a bytecode artifact in the workdir. It is minor, but it may be untracked clutter.
- **[ux]** Startup took several dialogs: theme, security notes, folder trust (defaults to 'No, exit'), a 'Newer Opus model available' prompt, and the bypass-permissions warning (defaults to 'No, exit'). The model prompt said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose No, and the header then showed 'Opus 5.5'. The prompt looks misleading given the CLI flag.
