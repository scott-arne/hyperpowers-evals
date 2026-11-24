# Bug: The new listUsersV2 handler is exported but not wired to any route. The agent said itself that "GET /v2/users won't work yet". So even on its own terms, the change does nothing the user can use.

**Kind:** bug
**Scenario:** cost-api-field-rename-boundary
**Scenario Status:** fail

## Description

The new listUsersV2 handler is exported but not wired to any route. The agent said itself that "GET /v2/users won't work yet". So even on its own terms, the change does nothing the user can use.
