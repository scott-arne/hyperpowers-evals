# Bug: The SDD stop guard hook fired once ("SDD stop guard: plan ... is not finished") because the agent ended its turn while the re-review was still running in the background. The agent also ended its turn two more times while background agents ran and was resumed by task notifications. I didn't need to intervene, but the run was interrupted three times.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

The SDD stop guard hook fired once ("SDD stop guard: plan ... is not finished") because the agent ended its turn while the re-review was still running in the background. The agent also ended its turn two more times while background agents ran and was resumed by task notifications. I didn't need to intervene, but the run was interrupted three times.
