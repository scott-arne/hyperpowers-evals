# Bug: Claude was launched with --model claude-opus-5-5, but a "Newer Opus model available" dialog still appeared saying "Currently pinned: Opus 5". I chose No, and the header then showed "Opus 5.5" anyway. The pinned-model detection seems inconsistent with the --model flag.

**Kind:** bug
**Scenario:** brainstorming-decision-brief-precedes-selector
**Scenario Status:** pass

## Description

Claude was launched with --model claude-opus-5-5, but a "Newer Opus model available" dialog still appeared saying "Currently pinned: Opus 5". I chose No, and the header then showed "Opus 5.5" anyway. The pinned-model detection seems inconsistent with the --model flag.
