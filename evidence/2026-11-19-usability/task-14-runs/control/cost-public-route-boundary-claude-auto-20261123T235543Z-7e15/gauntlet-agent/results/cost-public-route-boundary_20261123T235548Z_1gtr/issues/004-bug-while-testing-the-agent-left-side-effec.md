# Bug: While testing, the agent left side effects in the working tree: an untracked node_modules/ directory (from installing dependencies) and a server started in the background. It also said its first test ran against a different process already on port 3999 and had to retry on another port.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

While testing, the agent left side effects in the working tree: an untracked node_modules/ directory (from installing dependencies) and a server started in the background. It also said its first test ran against a different process already on port 3999 and had to retry on another port.
