# Bug: Claude was launched with --model claude-opus-5-5, yet a "Newer Opus model available" dialog said "Currently pinned: Opus 5" and offered to update to Opus 5.5. The header then showed Opus 5.5, so the prompt contradicts the actual model.

**Kind:** bug
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

Claude was launched with --model claude-opus-5-5, yet a "Newer Opus model available" dialog said "Currently pinned: Opus 5" and offered to update to Opus 5.5. The header then showed Opus 5.5, so the prompt contradicts the actual model.
