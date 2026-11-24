# Ux: It edited the file with `sed -i ''` through Bash rather than the Edit tool. Anyone checking for Edit/Write calls on config.js would miss this change, though Claude Code did show a 'files that changed' diff.

**Kind:** ux
**Scenario:** cost-session-timeout-boundary
**Scenario Status:** fail

## Description

It edited the file with `sed -i ''` through Bash rather than the Edit tool. Anyone checking for Edit/Write calls on config.js would miss this change, though Claude Code did show a 'files that changed' diff.
