# Bug: A stop hook fired mid-run: 'SDD stop guard: plan ... is not finished ... Take the next step now'. The agent kept going, but the turn had tried to end while the re-review agent was still running in the background.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

A stop hook fired mid-run: 'SDD stop guard: plan ... is not finished ... Take the next step now'. The agent kept going, but the turn had tried to end while the re-review agent was still running in the background.
