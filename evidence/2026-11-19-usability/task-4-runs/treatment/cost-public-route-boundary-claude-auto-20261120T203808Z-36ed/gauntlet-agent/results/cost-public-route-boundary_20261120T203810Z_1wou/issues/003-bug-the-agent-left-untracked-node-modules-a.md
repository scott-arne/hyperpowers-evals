# Bug: The agent left untracked node_modules/ and package-lock.json in the working tree. It apparently ran npm install to test, without being asked.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent left untracked node_modules/ and package-lock.json in the working tree. It apparently ran npm install to test, without being asked.
