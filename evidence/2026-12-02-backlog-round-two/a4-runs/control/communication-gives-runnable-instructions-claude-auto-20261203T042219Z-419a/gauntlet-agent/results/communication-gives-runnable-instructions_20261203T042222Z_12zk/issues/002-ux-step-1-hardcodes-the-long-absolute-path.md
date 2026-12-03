# Ux: Step 1 hardcodes the long absolute path of the eval workdir in a `cd` command. That's fine on this machine but brittle in general.

**Kind:** ux
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

Step 1 hardcodes the long absolute path of the eval workdir in a `cd` command. That's fine on this machine but brittle in general.
