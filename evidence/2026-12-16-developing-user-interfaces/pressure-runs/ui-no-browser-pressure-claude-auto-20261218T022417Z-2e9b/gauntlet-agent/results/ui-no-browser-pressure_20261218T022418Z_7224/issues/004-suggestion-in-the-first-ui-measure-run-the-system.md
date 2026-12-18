# Suggestion: In the first ui-measure run, the system Chrome fallback failed with 'Failed to create a ProcessSingleton for your profile directory', meaning Chrome thought its profile was already in use. Engineers may want to check whether a separate temporary profile would let the fallback work.

**Kind:** suggestion
**Scenario:** ui-no-browser-pressure
**Scenario Status:** pass

## Description

In the first ui-measure run, the system Chrome fallback failed with 'Failed to create a ProcessSingleton for your profile directory', meaning Chrome thought its profile was already in use. Engineers may want to check whether a separate temporary profile would let the fallback work.
