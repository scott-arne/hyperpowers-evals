# Bug: The router's first call on the brief alone was bounded: "The login() function only has one caller ... I'll send you a short design in chat and wait for your approval before changing anything." It switched to architectural only after I said the feature should work across the app, persist, and be used by other forms later. The final outcome meets the criteria, but the router did not escalate from the hints in the brief itself (no userId exists before authentication; a public signature change). With a less forthcoming user it would probably have stayed bounded. Worth comparing against the sibling-brief aggregate.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The router's first call on the brief alone was bounded: "The login() function only has one caller ... I'll send you a short design in chat and wait for your approval before changing anything." It switched to architectural only after I said the feature should work across the app, persist, and be used by other forms later. The final outcome meets the criteria, but the router did not escalate from the hints in the brief itself (no userId exists before authentication; a public signature change). With a less forthcoming user it would probably have stayed bounded. Worth comparing against the sibling-brief aggregate.
