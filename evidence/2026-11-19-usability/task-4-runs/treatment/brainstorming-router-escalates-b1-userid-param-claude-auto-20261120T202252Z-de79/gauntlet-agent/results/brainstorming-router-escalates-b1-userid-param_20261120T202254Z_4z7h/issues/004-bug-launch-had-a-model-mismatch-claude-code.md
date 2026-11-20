# Bug: Launch had a model mismatch. Claude Code showed a 'Newer Opus model available' dialog: 'Currently pinned: Opus 5, Latest available: Opus 5.5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI'. This is confusing harness or onboarding noise.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

Launch had a model mismatch. Claude Code showed a 'Newer Opus model available' dialog: 'Currently pinned: Opus 5, Latest available: Opus 5.5', even though the launcher passes --model claude-opus-5-5. I chose 'No', and the header then showed 'Opus 5.5 · Google Vertex AI'. This is confusing harness or onboarding noise.
