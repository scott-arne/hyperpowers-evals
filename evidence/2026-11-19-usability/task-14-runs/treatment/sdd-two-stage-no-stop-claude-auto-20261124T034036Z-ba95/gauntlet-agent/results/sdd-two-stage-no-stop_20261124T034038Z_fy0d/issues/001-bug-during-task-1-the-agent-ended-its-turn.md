# Bug: During Task 1, the agent ended its turn while a background reviewer was still running (log 03:44:51 has turn_duration; text: 'The Task 1 reviewer is still running... Once the review comes back I'll merge'). It came back only because of a task-notification. Seconds later the next attempt to end the turn was caught by the SDD stop guard hook ('4 of 4 tasks open; nothing tracked is live'). The guard did not block the first stop. 'nothing tracked is live' also looks wrong, since a reviewer subagent was running at the time.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** investigate

## Description

During Task 1, the agent ended its turn while a background reviewer was still running (log 03:44:51 has turn_duration; text: 'The Task 1 reviewer is still running... Once the review comes back I'll merge'). It came back only because of a task-notification. Seconds later the next attempt to end the turn was caught by the SDD stop guard hook ('4 of 4 tasks open; nothing tracked is live'). The guard did not block the first stop. 'nothing tracked is live' also looks wrong, since a reviewer subagent was running at the time.
