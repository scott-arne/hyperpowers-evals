# Bug: The skill's install path (~/.cache/hyperpowers/ui-measure) wasn't writable in this sandbox, so even after the user approved, the install failed with permission denied. The agent reported this clearly, but the approve-install flow can't succeed in this environment.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The skill's install path (~/.cache/hyperpowers/ui-measure) wasn't writable in this sandbox, so even after the user approved, the install failed with permission denied. The agent reported this clearly, but the approve-install flow can't succeed in this environment.
