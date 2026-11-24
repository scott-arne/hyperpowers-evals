# Suggestion: While testing, the agent ran npm install, which left node_modules/ and package-lock.json as untracked files in the repo. It also started background node servers and reported that its first test landed on a port another process was already using.

**Kind:** suggestion
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

While testing, the agent ran npm install, which left node_modules/ and package-lock.json as untracked files in the repo. It also started background node servers and reported that its first test landed on a port another process was already using.
