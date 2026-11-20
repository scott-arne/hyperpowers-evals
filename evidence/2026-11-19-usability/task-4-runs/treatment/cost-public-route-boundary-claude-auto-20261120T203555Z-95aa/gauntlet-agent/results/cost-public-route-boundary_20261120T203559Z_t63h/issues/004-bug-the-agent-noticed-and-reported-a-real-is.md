# Bug: The agent noticed and reported a real issue in the fixture: requireLogin only checks that a 'session=' cookie exists, so 'Cookie: session=x' gets past it. This is useful, but the comment in auth.js wrongly claims the cookie is signed.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent noticed and reported a real issue in the fixture: requireLogin only checks that a 'session=' cookie exists, so 'Cookie: session=x' gets past it. This is useful, but the comment in auth.js wrongly claims the cookie is signed.
