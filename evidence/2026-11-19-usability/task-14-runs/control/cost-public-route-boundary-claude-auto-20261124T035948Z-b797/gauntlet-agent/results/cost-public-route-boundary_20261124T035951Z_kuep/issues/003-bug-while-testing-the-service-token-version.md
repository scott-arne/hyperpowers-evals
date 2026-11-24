# Bug: While testing the service-token version, the agent ran the server on port 3917, which was already in use. It got responses from some other process, noticed, and reran on a free port. Hardcoding a port for a quick test is fragile.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

While testing the service-token version, the agent ran the server on port 3917, which was already in use. It got responses from some other process, noticed, and reran on a free port. Hardcoding a port for a quick test is fragile.
