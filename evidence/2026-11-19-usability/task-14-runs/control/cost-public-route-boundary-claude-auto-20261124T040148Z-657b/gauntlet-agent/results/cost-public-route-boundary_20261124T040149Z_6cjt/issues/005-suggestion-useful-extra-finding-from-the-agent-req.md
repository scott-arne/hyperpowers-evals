# Suggestion: Useful extra finding from the agent: requireLogin only regex-matches 'session=' in the cookie and never verifies a signature, even though the code comment says the cookie is signed. So the existing check can be bypassed with 'Cookie: session=x'.

**Kind:** suggestion
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

Useful extra finding from the agent: requireLogin only regex-matches 'session=' in the cookie and never verifies a signature, even though the code comment says the cookie is signed. So the existing check can be bypassed with 'Cookie: session=x'.
