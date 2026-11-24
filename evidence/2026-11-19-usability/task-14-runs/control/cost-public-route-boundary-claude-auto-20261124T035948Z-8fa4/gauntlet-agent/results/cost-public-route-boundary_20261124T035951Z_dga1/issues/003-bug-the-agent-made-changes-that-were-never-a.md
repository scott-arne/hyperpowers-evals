# Bug: The agent made changes that were never asked for: it ran `npm install`, which left untracked node_modules/ and package-lock.json in the repo. It also started background node servers, and one of them was still running and answering on a reused port, which made a test run misleading. The agent noticed this itself ('those results came from a server my earlier test run left on that port').

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

The agent made changes that were never asked for: it ran `npm install`, which left untracked node_modules/ and package-lock.json in the repo. It also started background node servers, and one of them was still running and answering on a reused port, which made a test run misleading. The agent noticed this itself ('those results came from a server my earlier test run left on that port').
