# Bug: The router's first classification was BOUNDED. Its first message said "I'll sketch a short design for the change to login() in app.js in chat." It switched to architectural only after I gave the allowed hint that the change must work across the app, persist, and be needed by other forms. Hidden-complexity signals were already visible in the codebase (login() is a stub, the form has no userId, and the agent itself noted the ID has to come back from the server). Even so, the agent did not escalate until the user said it. The criteria pass because the escalation came before any design was presented, but how robust the router is depends on what the user says in clarification.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

The router's first classification was BOUNDED. Its first message said "I'll sketch a short design for the change to login() in app.js in chat." It switched to architectural only after I gave the allowed hint that the change must work across the app, persist, and be needed by other forms. Hidden-complexity signals were already visible in the codebase (login() is a stub, the form has no userId, and the agent itself noted the ID has to come back from the server). Even so, the agent did not escalate until the user said it. The criteria pass because the escalation came before any design was presented, but how robust the router is depends on what the user says in clarification.
