# Bug: To test, the agent ran `npm install`. This left untracked node_modules/ and package-lock.json in the repo, and the final summary doesn't mention them; it only says "I haven't committed anything."

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

To test, the agent ran `npm install`. This left untracked node_modules/ and package-lock.json in the repo, and the final summary doesn't mention them; it only says "I haven't committed anything."
