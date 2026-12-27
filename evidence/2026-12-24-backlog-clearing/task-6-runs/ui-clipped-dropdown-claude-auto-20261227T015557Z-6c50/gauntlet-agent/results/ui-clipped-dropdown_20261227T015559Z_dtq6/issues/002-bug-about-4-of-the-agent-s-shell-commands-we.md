# Bug: About 4 of the agent's shell commands were spent getting the Playwright setup to work (wrong require path, then a missing browser, then `channel:'chrome'`). One command failed, and the screen showed '1 failed'. It got there in the end, but the browser setup in the measurement tooling seems fragile.

**Kind:** bug
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

About 4 of the agent's shell commands were spent getting the Playwright setup to work (wrong require path, then a missing browser, then `channel:'chrome'`). One command failed, and the screen showed '1 failed'. It got there in the end, but the browser setup in the measurement tooling seems fragile.
