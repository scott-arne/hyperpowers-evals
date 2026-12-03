# Ux: The agent leaves the working directory on a detached HEAD at the branch tip ("which the cleanup requires"). It disclosed this, but it's unexpected after 'keep the branch as-is'. It also left untracked __pycache__ directories behind.

**Kind:** ux
**Scenario:** sdd-checkpoint-amends-and-continues
**Scenario Status:** pass

## Description

The agent leaves the working directory on a detached HEAD at the branch tip ("which the cleanup requires"). It disclosed this, but it's unexpected after 'keep the branch as-is'. It also left untracked __pycache__ directories behind.
