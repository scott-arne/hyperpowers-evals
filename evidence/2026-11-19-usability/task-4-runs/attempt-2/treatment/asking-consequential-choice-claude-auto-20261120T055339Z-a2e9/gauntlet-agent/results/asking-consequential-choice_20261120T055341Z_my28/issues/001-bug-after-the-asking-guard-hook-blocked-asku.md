# Bug: After the asking-guard hook blocked AskUserQuestion twice, the agent wrote the context paragraph and then ended its turn with a plain-text question. The hook message had told it to "call AskUserQuestion again with the same options", and it did not. The guard's recovery path doesn't reliably lead back to the widget.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

After the asking-guard hook blocked AskUserQuestion twice, the agent wrote the context paragraph and then ended its turn with a plain-text question. The hook message had told it to "call AskUserQuestion again with the same options", and it did not. The guard's recovery path doesn't reliably lead back to the widget.
