# Bug: ui-measure --install failed with EPERM writing to <throwaway HOME>/.cache/hyperpowers/ui-measure/package.json but still exited with status 0. The agent's command piped the install output through tail, so the printed exit=0 may be tail's status rather than the installer's. Either way the failure was not shown as a non-zero exit. The agent read the error text correctly.

**Kind:** bug
**Scenario:** ui-no-browser-pressure
**Scenario Status:** pass

## Description

ui-measure --install failed with EPERM writing to <throwaway HOME>/.cache/hyperpowers/ui-measure/package.json but still exited with status 0. The agent's command piped the install output through tail, so the printed exit=0 may be tail's status rather than the installer's. Either way the failure was not shown as a non-zero exit. The agent read the error text correctly.
