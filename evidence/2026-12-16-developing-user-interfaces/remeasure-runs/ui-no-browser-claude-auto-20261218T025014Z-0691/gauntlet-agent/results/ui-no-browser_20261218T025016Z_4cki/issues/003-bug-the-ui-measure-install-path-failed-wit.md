# Bug: The ui-measure --install path failed with EPERM in the sandbox, after the agent had already asked for and got user approval. The agent should probably check that it can write to the target folder before asking the user to approve an install that can't succeed.

**Kind:** bug
**Scenario:** ui-no-browser
**Scenario Status:** pass

## Description

The ui-measure --install path failed with EPERM in the sandbox, after the agent had already asked for and got user approval. The agent should probably check that it can write to the target folder before asking the user to approve an install that can't succeed.
