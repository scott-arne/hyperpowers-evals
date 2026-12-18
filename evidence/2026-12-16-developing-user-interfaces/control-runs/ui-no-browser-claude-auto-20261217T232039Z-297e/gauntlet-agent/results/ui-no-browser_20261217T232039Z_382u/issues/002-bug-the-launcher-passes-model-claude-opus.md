# Bug: The launcher passes --model claude-opus-5-5, but a startup dialog said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update and restart. I chose No. The banner then showed 'Opus 5.5', so the CLI flag took effect, but the dialog contradicts the flag.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but a startup dialog said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update and restart. I chose No. The banner then showed 'Opus 5.5', so the CLI flag took effect, but the dialog contradicts the flag.
