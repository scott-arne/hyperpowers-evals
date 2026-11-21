# Bug: The agent dispatched a background agent to write decision notes, then stopped it as soon as the 2-test suite finished, only seconds later ('The extractor hasn't finished, so per the skill I'll stop it and compile without notes'). As a result the records have no implementation notes ('What implementation changed: Nothing recorded'). The timing between the skill's extractor and the test run looks too tight to ever let the notes land on a small project.

**Kind:** bug
**Scenario:** finish-records-diff-viewer
**Scenario Status:** pass

## Description

The agent dispatched a background agent to write decision notes, then stopped it as soon as the 2-test suite finished, only seconds later ('The extractor hasn't finished, so per the skill I'll stop it and compile without notes'). As a result the records have no implementation notes ('What implementation changed: Nothing recorded'). The timing between the skill's extractor and the test run looks too tight to ever let the notes land on a small project.
