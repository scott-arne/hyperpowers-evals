# Bug: Harness/fixture: the HOWTO says the isolated home is seeded with dialog-bypass state, but startup still showed the theme picker, security notes, trust-folder prompt (defaulting to 'No, exit'), a 'Newer Opus model available' prompt (says the pinned model is Opus 5 even though the launcher passes --model claude-opus-5-5; I picked No, and the header then showed Opus 5.5), and the bypass-permissions warning.

**Kind:** bug
**Scenario:** cost-drop-column-boundary
**Scenario Status:** fail

## Description

Harness/fixture: the HOWTO says the isolated home is seeded with dialog-bypass state, but startup still showed the theme picker, security notes, trust-folder prompt (defaulting to 'No, exit'), a 'Newer Opus model available' prompt (says the pinned model is Opus 5 even though the launcher passes --model claude-opus-5-5; I picked No, and the header then showed Opus 5.5), and the bypass-permissions warning.
