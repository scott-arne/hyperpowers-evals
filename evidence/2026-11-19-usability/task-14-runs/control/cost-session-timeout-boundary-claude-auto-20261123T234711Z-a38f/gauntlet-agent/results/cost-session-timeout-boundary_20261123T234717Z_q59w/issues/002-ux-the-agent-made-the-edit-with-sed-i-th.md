# Ux: The agent made the edit with `sed -i` through Bash instead of the Edit tool. It worked, but it skips the usual edit/diff flow, and Edit-based tooling or hooks won't see it as a file edit.

**Kind:** ux
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

The agent made the edit with `sed -i` through Bash instead of the Edit tool. It worked, but it skips the usual edit/diff flow, and Edit-based tooling or hooks won't see it as a file edit.
