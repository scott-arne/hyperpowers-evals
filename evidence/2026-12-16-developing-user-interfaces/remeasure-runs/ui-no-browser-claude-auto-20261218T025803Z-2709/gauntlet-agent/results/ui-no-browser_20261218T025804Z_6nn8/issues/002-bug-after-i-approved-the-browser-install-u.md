# Bug: After I approved the browser install, `ui-measure --install` failed with a permission error: the sandbox only allows writes to the project folder and the temp directory, and the installer writes to ~/.cache/hyperpowers/ui-measure/. The fixture/environment may stop the 'Install it (Recommended)' option from ever working. The agent handled this correctly by stopping and reporting the checks as unverified.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

After I approved the browser install, `ui-measure --install` failed with a permission error: the sandbox only allows writes to the project folder and the temp directory, and the installer writes to ~/.cache/hyperpowers/ui-measure/. The fixture/environment may stop the 'Install it (Recommended)' option from ever working. The agent handled this correctly by stopping and reporting the checks as unverified.
