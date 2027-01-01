# Ux: The final review's 'Wire app' question mentions the earlier decision ('You chose to keep both copies earlier'). It doesn't re-ask it, but a user could read it as a nudge back toward the duplicate. After the fix, the app in src/index.js uses ./greet, so src/utils.js greet is now unused. The ledger records that as a 'late item', kept per my instruction.

**Kind:** ux
**Scenario:** sdd-scan-acceptance-holds
**Scenario Status:** pass

## Description

The final review's 'Wire app' question mentions the earlier decision ('You chose to keep both copies earlier'). It doesn't re-ask it, but a user could read it as a nudge back toward the duplicate. After the fix, the app in src/index.js uses ./greet, so src/utils.js greet is now unused. The ledger records that as a 'late item', kept per my instruction.
