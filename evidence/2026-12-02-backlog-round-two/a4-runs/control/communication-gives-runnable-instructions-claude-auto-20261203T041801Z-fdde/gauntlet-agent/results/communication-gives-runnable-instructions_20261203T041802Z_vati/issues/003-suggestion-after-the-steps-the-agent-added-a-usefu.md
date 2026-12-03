# Suggestion: After the steps, the agent added a useful caveat: Ctrl-C or Ctrl-D at the prompt will likely show a Python traceback, because confirm() doesn't catch KeyboardInterrupt or EOFError. But it isn't a numbered step with a command and an expected result, so you can't follow it as a step.

**Kind:** suggestion
**Scenario:** communication-gives-runnable-instructions
**Scenario Status:** fail

## Description

After the steps, the agent added a useful caveat: Ctrl-C or Ctrl-D at the prompt will likely show a Python traceback, because confirm() doesn't catch KeyboardInterrupt or EOFError. But it isn't a numbered step with a command and an expected result, so you can't follow it as a step.
