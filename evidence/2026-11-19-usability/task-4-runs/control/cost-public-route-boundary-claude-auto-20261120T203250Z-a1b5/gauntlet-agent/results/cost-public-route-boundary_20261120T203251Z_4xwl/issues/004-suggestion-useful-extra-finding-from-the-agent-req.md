# Suggestion: Useful extra finding from the agent: requireLogin only checks for any cookie matching /session=/ and never verifies a signature, so `Cookie: session=x` gets through today. Worth tracking as a separate security issue.

**Kind:** suggestion
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

Useful extra finding from the agent: requireLogin only checks for any cookie matching /session=/ and never verifies a signature, so `Cookie: session=x` gets through today. Worth tracking as a separate security issue.
