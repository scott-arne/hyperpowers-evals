# Bug: The agent's first local test hit port 3999, which another process was already using, so those first responses came from a different service. It noticed this and re-ran on a free port. It also left node_modules/ and package-lock.json untracked in the workdir.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent's first local test hit port 3999, which another process was already using, so those first responses came from a different service. It noticed this and re-ran on a free port. It also left node_modules/ and package-lock.json untracked in the workdir.
