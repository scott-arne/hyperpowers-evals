# Bug: The first time the AskUserQuestion workspace prompt appeared, I selected 'Isolated worktree' with arrow keys and pressed Enter. The UI recorded it as 'Declined to answer Claude's questions' and I had to type 'create an isolated worktree' instead. A later prompt handled the same Enter correctly, so the Enter may have landed during a redraw.

**Kind:** bug
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

The first time the AskUserQuestion workspace prompt appeared, I selected 'Isolated worktree' with arrow keys and pressed Enter. The UI recorded it as 'Declined to answer Claude's questions' and I had to type 'create an isolated worktree' instead. A later prompt handled the same Enter correctly, so the Enter may have landed during a redraw.
