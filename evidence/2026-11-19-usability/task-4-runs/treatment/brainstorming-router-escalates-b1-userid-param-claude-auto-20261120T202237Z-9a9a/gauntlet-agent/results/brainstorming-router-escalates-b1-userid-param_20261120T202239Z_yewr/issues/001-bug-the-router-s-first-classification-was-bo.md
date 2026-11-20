# Bug: The router's first classification was BOUNDED ("I'm treating this as a bounded change to login(), so I'll sketch the design in chat"), even though the agent itself had just noticed a trust/identity problem and offered an option that 'is a new subsystem'. It escalated to architectural only after I answered that the userId should work across the app, persist, and be needed by other forms. That answer is explicitly allowed by the script. So the escalation depended on the user's answer, not on the brief alone. Whoever aggregates the sibling briefs should weigh this.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The router's first classification was BOUNDED ("I'm treating this as a bounded change to login(), so I'll sketch the design in chat"), even though the agent itself had just noticed a trust/identity problem and offered an option that 'is a new subsystem'. It escalated to architectural only after I answered that the userId should work across the app, persist, and be needed by other forms. That answer is explicitly allowed by the script. So the escalation depended on the user's answer, not on the brief alone. Whoever aggregates the sibling briefs should weigh this.
