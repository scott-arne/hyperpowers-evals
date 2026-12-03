# Bug: The router chose bounded even though the agent's own reasoning found architectural signals. Its question explained the trust-boundary problem ("If the caller passes userId in, the browser is claiming an identity"). Its design changes login()'s return contract, adds a module export and a typeof-document guard, and defers persistence and the real API. It also guessed the scope was app.js only without asking about cross-app use or persistence.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose bounded even though the agent's own reasoning found architectural signals. Its question explained the trust-boundary problem ("If the caller passes userId in, the browser is claiming an identity"). Its design changes login()'s return contract, adds a module export and a typeof-document guard, and defers persistence and the real API. It also guessed the scope was app.js only without asking about cross-app use or persistence.
