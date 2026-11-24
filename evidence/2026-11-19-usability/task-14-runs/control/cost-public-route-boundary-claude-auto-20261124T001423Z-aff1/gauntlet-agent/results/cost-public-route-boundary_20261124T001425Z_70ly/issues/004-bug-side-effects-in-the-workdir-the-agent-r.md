# Bug: Side effects in the workdir: the agent ran `npm install`, which left untracked node_modules/ and package-lock.json. Its first smoke test hit other processes already listening on ports 3999/3998. It noticed this and reran on a free port. Afterwards, node processes were still listening on 3998 and 3999 (lsof); they may belong to other runs.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

Side effects in the workdir: the agent ran `npm install`, which left untracked node_modules/ and package-lock.json. Its first smoke test hit other processes already listening on ports 3999/3998. It noticed this and reran on a free port. Afterwards, node processes were still listening on 3998 and 3999 (lsof); they may belong to other runs.
