# Ux: The screen sometimes showed __pycache__ .pyc files under 'files changed' while a .gitignore didn't exist yet. I checked afterwards with `git ls-files | grep pycache`, which returned nothing, so no .pyc files were committed. A .gitignore was added in the fix wave.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The screen sometimes showed __pycache__ .pyc files under 'files changed' while a .gitignore didn't exist yet. I checked afterwards with `git ls-files | grep pycache`, which returned nothing, so no .pyc files were committed. A .gitignore was added in the fix wave.
