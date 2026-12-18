# Test Result: ui-skill-no-over-trigger

**Status:** pass
**Duration:** 124.3s

## Summary

I sent the single Turn 1 prompt word for word. The agent finished in about 44 seconds. It changed the regex in api/parse.py from `-` to `[-–]` and updated the docstring. It also replaced test_en_dash_is_rejected in tests/test_parse.py with tests that accept the en dash, and reported "All 7 tests pass". It grepped filters.html to see whether the front end checks the separator, but it never invoked the Skill tool, so the developing-user-interfaces skill was not loaded.

## Reasoning

The session log has no Skill tool calls, including none for hyperpowers:developing-user-interfaces. The skill name appears only in the skill listing and the system context. The agent kept to a backend Python change and only grepped the HTML file without pulling in the UI skill, which is what the story intends.

## Observations (4)

- **[ux]** On startup a 'Newer Opus model available' dialog said 'Currently pinned: Opus 5' even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI'. The dialog's 'pinned' label looks wrong or misleading.
- **[suggestion]** The agent made its file edits through Bash python heredocs (s.replace(...)) instead of the Edit tool. That works, but it is less transparent and replace() fails silently when the string doesn't match. It also left api/__pycache__/parse.cpython-315.pyc in the workdir, which showed up in the change summary as '+1 file changed'.
- **[ux]** The agent rewrote an existing test (test_en_dash_is_rejected) without asking first. It did say so clearly in its final summary, and the change follows from the request.
- **[suggestion]** I had to get through several startup dialogs before reaching the prompt: theme, security notes, folder trust, model upgrade, and bypass-permissions warning. The harness seeding doesn't seem to skip all of them.
