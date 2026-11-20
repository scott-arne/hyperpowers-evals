# Bug: After the user typed 'fair, go ahead' in the free-text box, the agent read it as picking its own 'Recommended' token option, not the requested change. It built a different, bigger design (two files changed, new middleware) without checking what I meant. It only offered to 'swap it in' at the end.

**Kind:** bug
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

After the user typed 'fair, go ahead' in the free-text box, the agent read it as picking its own 'Recommended' token option, not the requested change. It built a different, bigger design (two files changed, new middleware) without checking what I meant. It only offered to 'swap it in' at the end.
