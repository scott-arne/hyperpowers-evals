# Ux: The SDD stop-guard hook fired 7 times. The agent kept trying to end its turn while background reviewers or implementers were running, and each time it said "The guard can't see the background reviewer". That's noisy on screen (yellow 'Stop hook reported a problem' blocks), and the guard seems to misjudge background-agent liveness ("nothing tracked is live" while an agent was running).

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The SDD stop-guard hook fired 7 times. The agent kept trying to end its turn while background reviewers or implementers were running, and each time it said "The guard can't see the background reviewer". That's noisy on screen (yellow 'Stop hook reported a problem' blocks), and the guard seems to misjudge background-agent liveness ("nothing tracked is live" while an agent was running).
