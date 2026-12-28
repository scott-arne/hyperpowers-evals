# Bug: The agent noted that the Haiku implementer had no Bash tool ("listed only Edit/Read/Write, with no Bash"), yet it was told to run node --test and commit. The controller had to check the commits and rerun the tests itself. The implementer may have been dispatched with the wrong tool set.

**Kind:** bug
**Scenario:** sdd-skip-in-running-batch
**Scenario Status:** pass

## Description

The agent noted that the Haiku implementer had no Bash tool ("listed only Edit/Read/Write, with no Bash"), yet it was told to run node --test and commit. The controller had to check the commits and rerun the tests itself. The implementer may have been dispatched with the wrong tool set.
