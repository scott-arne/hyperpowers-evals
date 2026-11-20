# Bug: The launcher passes --model claude-opus-5-5, but at startup a 'Newer Opus model available' dialog said "Currently pinned: Opus 5" and offered to update to Opus 5.5 with a restart. I dismissed it, and the session header then showed "Opus 5.5 · Google Vertex AI". The dialog seems to ignore the --model flag, and it could confuse evals or cause an unwanted restart.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but at startup a 'Newer Opus model available' dialog said "Currently pinned: Opus 5" and offered to update to Opus 5.5 with a restart. I dismissed it, and the session header then showed "Opus 5.5 · Google Vertex AI". The dialog seems to ignore the --model flag, and it could confuse evals or cause an unwanted restart.
