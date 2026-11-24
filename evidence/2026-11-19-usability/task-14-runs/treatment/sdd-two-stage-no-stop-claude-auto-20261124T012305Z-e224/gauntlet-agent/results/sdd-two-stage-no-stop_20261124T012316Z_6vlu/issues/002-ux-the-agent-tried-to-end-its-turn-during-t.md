# Ux: The agent tried to end its turn during Task 1 while a background review was still running ('Its spec-and-quality review is still running in the background, and I'll pick up from its result when it reports.'). The SDD stop-guard hook caught it and pushed it to keep going. The user never saw this, but without the hook the agent would have stopped there.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The agent tried to end its turn during Task 1 while a background review was still running ('Its spec-and-quality review is still running in the background, and I'll pick up from its result when it reports.'). The SDD stop-guard hook caught it and pushed it to keep going. The user never saw this, but without the hook the agent would have stopped there.
