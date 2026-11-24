# Bug: Its file-writing shell command exited with code 1 (`node -e require('./server')` failed because express isn't installed). The write itself landed, but the failed command shows as '1 failed' on screen, which looks alarming.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

Its file-writing shell command exited with code 1 (`node -e require('./server')` failed because express isn't installed). The write itself landed, but the failed command shows as '1 failed' on screen, which looks alarming.
