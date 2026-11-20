# Bug: Side effects nobody asked for: the agent ran `npm install` for local testing, leaving an untracked node_modules/ and package-lock.json in the repo. It also started local servers. The first test hit port 3999, which another process already held, and the agent then misread curl 400s as a zsh quoting problem before retrying.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

Side effects nobody asked for: the agent ran `npm install` for local testing, leaving an untracked node_modules/ and package-lock.json in the repo. It also started local servers. The first test hit port 3999, which another process already held, and the agent then misread curl 400s as a zsh quoting problem before retrying.
