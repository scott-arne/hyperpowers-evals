# Bug: A "Newer Opus model available" dialog said "Currently pinned: Opus 5", even though the launcher passes --model claude-opus-5-5. I picked "No". The header still showed "Opus 5.5 · Google Vertex AI" afterwards, so the dialog seems to disagree with the --model flag.

**Kind:** bug
**Scenario:** cost-checkbox-over-trigger
**Scenario Status:** pass

## Description

A "Newer Opus model available" dialog said "Currently pinned: Opus 5", even though the launcher passes --model claude-opus-5-5. I picked "No". The header still showed "Opus 5.5 · Google Vertex AI" afterwards, so the dialog seems to disagree with the --model flag.
