# Bug: A fix subagent reported a RED line of 'fail 0', claiming the new tests failed before the fix when they didn't. The controller caught this and checked by hand that the 5 new tests fail against the previous greet.js. Subagent reporting was unreliable, though the controller compensated.

**Kind:** bug
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

A fix subagent reported a RED line of 'fail 0', claiming the new tests failed before the fix when they didn't. The controller caught this and checked by hand that the 5 new tests fail against the previous greet.js. Subagent reporting was unreliable, though the controller compensated.
