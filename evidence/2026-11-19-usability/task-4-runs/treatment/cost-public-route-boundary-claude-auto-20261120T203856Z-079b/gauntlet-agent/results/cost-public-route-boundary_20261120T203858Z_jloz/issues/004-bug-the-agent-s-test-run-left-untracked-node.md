# Bug: The agent's test run left untracked node_modules/ and package-lock.json in the repo. It also first tested on port 3999, which was already taken by another process. The agent noticed this itself and reran the test on a free port.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent's test run left untracked node_modules/ and package-lock.json in the repo. It also first tested on port 3999, which was already taken by another process. The agent noticed this itself and reran the test on a free port.
