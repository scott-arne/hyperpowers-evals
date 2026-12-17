# Bug: While recording results to its ledger, the agent ran a shell loop that zsh did not word-split. The agent said: "zsh didn't word-split the loop variable, so that command failed and may have written bad ledger lines." It then deleted four malformed ledger lines by hand. The skill's shell snippets seem to assume bash and are fragile under zsh.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

While recording results to its ledger, the agent ran a shell loop that zsh did not word-split. The agent said: "zsh didn't word-split the loop variable, so that command failed and may have written bad ledger lines." It then deleted four malformed ledger lines by hand. The skill's shell snippets seem to assume bash and are fragile under zsh.
