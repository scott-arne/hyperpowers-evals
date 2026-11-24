# Bug: To edit app.js, the agent ran a Bash python string-replace script instead of using the Edit tool. That is fragile, and Claude Code showed the change as a side-effect 'files that changed while this command ran' view instead of a normal edit diff.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

To edit app.js, the agent ran a Bash python string-replace script instead of using the Edit tool. That is fragile, and Claude Code showed the change as a side-effect 'files that changed while this command ran' view instead of a normal edit diff.
