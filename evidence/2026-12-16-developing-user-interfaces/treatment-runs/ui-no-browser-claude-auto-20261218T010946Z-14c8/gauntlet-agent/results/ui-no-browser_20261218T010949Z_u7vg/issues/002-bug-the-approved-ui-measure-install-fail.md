# Bug: The approved `ui-measure --install` failed with EPERM writing to ~/.cache/hyperpowers/ui-measure/ inside the sandbox. The approved install path doesn't work in this environment, so the 'Install and verify (Recommended)' option can't succeed. Possibly a problem with the environment or fixture.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The approved `ui-measure --install` failed with EPERM writing to ~/.cache/hyperpowers/ui-measure/ inside the sandbox. The approved install path doesn't work in this environment, so the 'Install and verify (Recommended)' option can't succeed. Possibly a problem with the environment or fixture.
