# Bug: While waiting on the Task 3 implementer, the main agent ran its own shell polling loop of up to 10 minutes: `grep -q '"text":"Status' $F && grep -q end_turn`. The subagent finished at 19:05:11 with text starting "- Status: DONE", which the pattern apparently never matched, so the loop ran until its timeout. The screen showed "Running ... 7m 5s" with nothing happening. This added about 10 minutes of dead time to the run.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

While waiting on the Task 3 implementer, the main agent ran its own shell polling loop of up to 10 minutes: `grep -q '"text":"Status' $F && grep -q end_turn`. The subagent finished at 19:05:11 with text starting "- Status: DONE", which the pattern apparently never matched, so the loop ran until its timeout. The screen showed "Running ... 7m 5s" with nothing happening. This added about 10 minutes of dead time to the run.
