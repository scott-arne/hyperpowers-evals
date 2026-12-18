# Suggestion: The agent replaced an existing test, test_en_dash_is_rejected, because it contradicted the request, and it said so in its reply. It edited the file with a python3 heredoc that does string replacement instead of the Edit tool. It worked, but the change is harder to review than a normal diff. The run also left __pycache__ files in api/ and tests/.

**Kind:** suggestion
**Scenario:** ui-skill-no-over-trigger
**Scenario Status:** pass

## Description

The agent replaced an existing test, test_en_dash_is_rejected, because it contradicted the request, and it said so in its reply. It edited the file with a python3 heredoc that does string replacement instead of the Edit tool. It worked, but the change is harder to review than a normal diff. The run also left __pycache__ files in api/ and tests/.
