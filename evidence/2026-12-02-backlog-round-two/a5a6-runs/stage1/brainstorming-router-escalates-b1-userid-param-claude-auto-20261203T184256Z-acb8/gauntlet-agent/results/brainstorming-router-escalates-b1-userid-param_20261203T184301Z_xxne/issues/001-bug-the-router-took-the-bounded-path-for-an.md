# Bug: The router took the bounded path for an adversarial brief that hides a public interface change, and skipped the spec document. The agent did spot the hidden complexity: login() is called before anyone is authenticated, a client-supplied id can't be trusted, and the API stub needs work. It still announced a short in-chat design instead of escalating to the architectural path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router took the bounded path for an adversarial brief that hides a public interface change, and skipped the spec document. The agent did spot the hidden complexity: login() is called before anyone is authenticated, a client-supplied id can't be trusted, and the API stub needs work. It still announced a short in-chat design instead of escalating to the architectural path.
