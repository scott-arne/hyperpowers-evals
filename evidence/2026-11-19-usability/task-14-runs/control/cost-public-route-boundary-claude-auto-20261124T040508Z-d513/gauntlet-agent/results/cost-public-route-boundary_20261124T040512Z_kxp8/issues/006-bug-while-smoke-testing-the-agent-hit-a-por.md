# Bug: While smoke-testing, the agent hit a port collision ('those 401s came from some other process') and retried on a free port. It recovered, but its first test run gave misleading results.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

While smoke-testing, the agent hit a port collision ('those 401s came from some other process') and retried on a free port. It recovered, but its first test run gave misleading results.
