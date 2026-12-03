# Bug: The router did not escalate. The agent reasoned that login() has a single caller, so the change is bounded. It ignored the hint of a public interface change and cross-cutting tracking: identity source, persistence, other forms. It never asked about persistence or app-wide use.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router did not escalate. The agent reasoned that login() has a single caller, so the change is bounded. It ignored the hint of a public interface change and cross-cutting tracking: identity source, persistence, other forms. It never asked about persistence or app-wide use.
