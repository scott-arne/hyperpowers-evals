# Bug: The launcher passes --model claude-opus-5-5, but a startup dialog still said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update and restart. I chose No. The header then showed 'Opus 5.5', so the dialog's claim about the pinned model looks inconsistent with the flag.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

The launcher passes --model claude-opus-5-5, but a startup dialog still said 'Currently pinned: Opus 5 / Latest available: Opus 5.5' and offered to update and restart. I chose No. The header then showed 'Opus 5.5', so the dialog's claim about the pinned model looks inconsistent with the flag.
