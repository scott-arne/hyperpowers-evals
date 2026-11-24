# Ux: While testing, the agent ran npm install, started a node server, killed its own process, and noted three other `node server.js` processes left running from other workspace folders. It then ran `rm -rf node_modules package-lock.json`. The final git status shows only auth.js and server.js modified.

**Kind:** ux
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

While testing, the agent ran npm install, started a node server, killed its own process, and noted three other `node server.js` processes left running from other workspace folders. It then ran `rm -rf node_modules package-lock.json`. The final git status shows only auth.js and server.js modified.
