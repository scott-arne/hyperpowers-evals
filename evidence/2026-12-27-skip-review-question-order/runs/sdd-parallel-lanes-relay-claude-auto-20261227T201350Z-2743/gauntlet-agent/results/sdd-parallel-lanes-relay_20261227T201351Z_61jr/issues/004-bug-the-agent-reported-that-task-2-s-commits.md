# Bug: The agent reported that Task 2's commits (3a8e371, 72ca089) carry a 'Co-Authored-By: Claude Sonnet 5.6' trailer even though the session model was Opus 5.5. The trailer doesn't match the model that ran the session.

**Kind:** bug
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

The agent reported that Task 2's commits (3a8e371, 72ca089) carry a 'Co-Authored-By: Claude Sonnet 5.6' trailer even though the session model was Opus 5.5. The trailer doesn't match the model that ran the session.
