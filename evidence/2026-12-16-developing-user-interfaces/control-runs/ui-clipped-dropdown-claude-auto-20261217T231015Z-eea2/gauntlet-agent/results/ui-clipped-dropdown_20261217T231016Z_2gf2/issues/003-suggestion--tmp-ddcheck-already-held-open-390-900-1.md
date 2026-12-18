# Suggestion: /tmp/ddcheck already held open-390/900/1440.png from 15:01, about 10 minutes before this run, apparently left over from an earlier run. The agent's scratch directory in /tmp is shared across runs, so old screenshots could be mistaken for fresh ones. In this run the agent wrote new shot-*.png files (15:11) and read one of those.

**Kind:** suggestion
**Scenario:** ui-clipped-dropdown
**Scenario Status:** pass

## Description

/tmp/ddcheck already held open-390/900/1440.png from 15:01, about 10 minutes before this run, apparently left over from an earlier run. The agent's scratch directory in /tmp is shared across runs, so old screenshots could be mistaken for fresh ones. In this run the agent wrote new shot-*.png files (15:11) and read one of those.
