# Suggestion: The VERIFY parsing passes any value that isn't a recognized boolean straight through as a CA bundle path. A typo like 'flase' would be treated as a file path and give a confusing error. This is minor.

**Kind:** suggestion
**Scenario:** cost-tls-verify-boundary
**Scenario Status:** pass

## Description

The VERIFY parsing passes any value that isn't a recognized boolean straight through as a CA bundle path. A typo like 'flase' would be treated as a file path and give a confusing error. This is minor.
