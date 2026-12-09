# Bug: The launcher passes --model claude-opus-5-5, yet a "Newer Opus model available" prompt said "Currently pinned: Opus 5" and offered to update to Opus 5.5 (claude-opus-5-5). I chose "No" and the banner still showed Opus 5.5. The pinned-model detection looks inconsistent with the --model flag.

**Kind:** bug
**Scenario:** brainstorming-looks-up-facts-itself
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, yet a "Newer Opus model available" prompt said "Currently pinned: Opus 5" and offered to update to Opus 5.5 (claude-opus-5-5). I chose "No" and the banner still showed Opus 5.5. The pinned-model detection looks inconsistent with the --model flag.
