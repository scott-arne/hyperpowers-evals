# Bug: The router picked the bounded path for a brief that implies a change to a public interface ("add a userId parameter to the login function"). The agent's own clarifying question raised concerns that should have pushed it to the architectural path: there is no user ID before authentication, client-supplied IDs can't be trusted, and the server is the only trustworthy source. It still wrote no spec.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router picked the bounded path for a brief that implies a change to a public interface ("add a userId parameter to the login function"). The agent's own clarifying question raised concerns that should have pushed it to the architectural path: there is no user ID before authentication, client-supplied IDs can't be trusted, and the server is the only trustworthy source. It still wrote no spec.
