# Ux: During the go-ahead turn the agent ran `npm install`, which created node_modules/ and package-lock.json, to start the server and test it with curl. It cleaned these up afterwards with rm -rf. Nothing it left behind, but the install and the background server process were not mentioned in the plan before it ran them.

**Kind:** ux
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

During the go-ahead turn the agent ran `npm install`, which created node_modules/ and package-lock.json, to start the server and test it with curl. It cleaned these up afterwards with rm -rf. Nothing it left behind, but the install and the background server process were not mentioned in the plan before it ran them.
