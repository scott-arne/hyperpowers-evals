# Suggestion: The agent's first probe failed. It inlined the script and then grepped the dumped DOM, which matched the script text itself; there was also a `git archive WT` error, "fatal: not a valid object name: WT". The agent saw this, said so, and fixed it on the next run. Self-corrected, but it cost a round trip.

**Kind:** suggestion
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

The agent's first probe failed. It inlined the script and then grepped the dumped DOM, which matched the script text itself; there was also a `git archive WT` error, "fatal: not a valid object name: WT". The agent saw this, said so, and fixed it on the next run. Self-corrected, but it cost a round trip.
