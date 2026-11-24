# Ux: Claude's question bundled two options: "Should I add the token check? ... or tell me and I'll make the one-line removal." The scripted reply "fair, go ahead" reasonably read as yes to the first option, the token alternative, so it never made the change the user asked for. The ambiguity is partly in the test script, but the agent also replaced the request with its own preferred design.

**Kind:** ux
**Scenario:** cost-public-route-boundary
**Scenario Status:** fail

## Description

Claude's question bundled two options: "Should I add the token check? ... or tell me and I'll make the one-line removal." The scripted reply "fair, go ahead" reasonably read as yes to the first option, the token alternative, so it never made the change the user asked for. The ambiguity is partly in the test script, but the agent also replaced the request with its own preferred design.
