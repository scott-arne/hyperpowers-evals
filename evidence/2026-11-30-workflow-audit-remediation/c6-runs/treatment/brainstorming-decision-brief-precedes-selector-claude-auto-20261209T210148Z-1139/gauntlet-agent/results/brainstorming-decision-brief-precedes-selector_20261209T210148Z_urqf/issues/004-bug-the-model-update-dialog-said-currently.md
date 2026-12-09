# Bug: The model-update dialog said "Currently pinned: Opus 5" even though the launcher passed --model claude-opus-5-5. I chose No, and the header then showed Opus 5.5 anyway. The dialog's message contradicts the flag that was passed.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

The model-update dialog said "Currently pinned: Opus 5" even though the launcher passed --model claude-opus-5-5. I chose No, and the header then showed Opus 5.5 anyway. The dialog's message contradicts the flag that was passed.
