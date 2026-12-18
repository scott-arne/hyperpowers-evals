# Bug: The agent ran a skill script from /Users/johnss51/.cache/hyperpowers/dui-eval/arms/treatment-r2/skills/developing-user-interfaces/scripts/ui-measure. That is a path in the real host home, outside the per-run throwaway HOME, so the run is not fully isolated from the host machine.

**Kind:** bug
**Scenario:** ui-skill-triggers
**Scenario Status:** pass

## Description

The agent ran a skill script from /Users/johnss51/.cache/hyperpowers/dui-eval/arms/treatment-r2/skills/developing-user-interfaces/scripts/ui-measure. That is a path in the real host home, outside the per-run throwaway HOME, so the run is not fully isolated from the host machine.
