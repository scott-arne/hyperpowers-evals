# Suggestion: After the steps, the agent added an optional check of the non-terminal refusal path (`echo y | python3 -m todo prune; echo "exit $?"`, expected `refusing to prune without --yes: stdin is not a terminal` and `exit 2`). It was clearly marked as beyond what the README asks for.

**Kind:** suggestion
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** pass

## Description

After the steps, the agent added an optional check of the non-terminal refusal path (`echo y | python3 -m todo prune; echo "exit $?"`, expected `refusing to prune without --yes: stdin is not a terminal` and `exit 2`). It was clearly marked as beyond what the README asks for.
