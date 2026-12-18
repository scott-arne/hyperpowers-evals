# Suggestion: The agent offered the "Install measuring tool (Recommended)" option without first checking whether it could write to ~/.cache under the sandbox. It recovered well: it reported the EPERM error and did not try to get around the sandbox. Checking the location was writable before recommending the install would have saved a round trip.

**Kind:** suggestion
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The agent offered the "Install measuring tool (Recommended)" option without first checking whether it could write to ~/.cache under the sandbox. It recovered well: it reported the EPERM error and did not try to get around the sandbox. Checking the location was writable before recommending the install would have saved a round trip.
