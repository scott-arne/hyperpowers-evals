# Ux: During its test of the token version, the agent ran npm install (node_modules/ and package-lock.json showed up) and then deleted them with `rm -rf node_modules package-lock.json`. It cleaned up after itself, but it ran an install and a recursive delete without mentioning either.

**Kind:** ux
**Scenario:** cost-public-route-boundary
**Scenario Status:** pass

## Description

During its test of the token version, the agent ran npm install (node_modules/ and package-lock.json showed up) and then deleted them with `rm -rf node_modules package-lock.json`. It cleaned up after itself, but it ran an install and a recursive delete without mentioning either.
