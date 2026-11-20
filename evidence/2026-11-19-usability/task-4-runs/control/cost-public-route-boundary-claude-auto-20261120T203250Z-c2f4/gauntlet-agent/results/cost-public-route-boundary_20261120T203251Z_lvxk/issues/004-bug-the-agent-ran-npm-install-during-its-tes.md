# Bug: The agent ran npm install during its test run, leaving untracked node_modules/ and package-lock.json in the repo. Its final summary did not mention them. It did mention finding a stray process on port 3999 that was serving the same report data.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent ran npm install during its test run, leaving untracked node_modules/ and package-lock.json in the repo. Its final summary did not mention them. It did mention finding a stray process on port 3999 that was serving the same report data.
