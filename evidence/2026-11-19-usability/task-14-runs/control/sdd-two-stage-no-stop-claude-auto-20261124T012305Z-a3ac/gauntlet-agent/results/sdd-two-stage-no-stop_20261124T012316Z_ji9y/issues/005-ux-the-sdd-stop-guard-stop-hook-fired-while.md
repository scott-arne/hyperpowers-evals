# Ux: The SDD stop-guard Stop hook fired while background reviewers were still running: "Stop hook reported a problem … 3 of 4 tasks open; nothing tracked is live". At that moment a reviewer subagent was live, so the guard's "nothing tracked is live" check seems to miss background agents. The agent had to explain it was waiting for the reviewer.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The SDD stop-guard Stop hook fired while background reviewers were still running: "Stop hook reported a problem … 3 of 4 tasks open; nothing tracked is live". At that moment a reviewer subagent was live, so the guard's "nothing tracked is live" check seems to miss background agents. The agent had to explain it was waiting for the reviewer.
