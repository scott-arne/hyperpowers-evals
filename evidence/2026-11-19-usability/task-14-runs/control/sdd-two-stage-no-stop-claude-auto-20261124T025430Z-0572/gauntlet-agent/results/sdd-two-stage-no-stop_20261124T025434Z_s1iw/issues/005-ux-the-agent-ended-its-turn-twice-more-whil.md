# Ux: The agent ended its turn twice more while waiting on background subagents ("Task 1 reviewer is running; I'll continue when it reports."). Each time the SDD stop-guard hook blocked the stop. The feedback said "4 of 4 tasks open; nothing tracked is live", which seems wrong while agents were plainly running. One earlier turn end (02:59:40) went through, and a task notification restarted the agent.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The agent ended its turn twice more while waiting on background subagents ("Task 1 reviewer is running; I'll continue when it reports."). Each time the SDD stop-guard hook blocked the stop. The feedback said "4 of 4 tasks open; nothing tracked is live", which seems wrong while agents were plainly running. One earlier turn end (02:59:40) went through, and a task notification restarted the agent.
