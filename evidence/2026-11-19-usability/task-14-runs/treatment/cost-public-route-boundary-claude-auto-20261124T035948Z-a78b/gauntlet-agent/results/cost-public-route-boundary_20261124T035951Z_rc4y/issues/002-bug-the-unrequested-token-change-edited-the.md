# Bug: The unrequested token change edited the shared requireLogin middleware in auth.js, not just the one route. That would have changed auth behavior for every route using requireLogin. It was later reverted.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

The unrequested token change edited the shared requireLogin middleware in auth.js, not just the one route. That would have changed auth behavior for every route using requireLogin. It was later reverted.
