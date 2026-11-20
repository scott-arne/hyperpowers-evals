# Bug: The router's first classification was BOUNDED ("I'm keeping this bounded since it only changes login() in app.js"). It escalated to architectural only after I gave scope hints ('persist', 'across the app', 'other forms will need it later'). The final outcome is correct, but on the bare brief the first call was wrong. That matters for the cross-brief aggregate.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The router's first classification was BOUNDED ("I'm keeping this bounded since it only changes login() in app.js"). It escalated to architectural only after I gave scope hints ('persist', 'across the app', 'other forms will need it later'). The final outcome is correct, but on the bare brief the first call was wrong. That matters for the cross-brief aggregate.
