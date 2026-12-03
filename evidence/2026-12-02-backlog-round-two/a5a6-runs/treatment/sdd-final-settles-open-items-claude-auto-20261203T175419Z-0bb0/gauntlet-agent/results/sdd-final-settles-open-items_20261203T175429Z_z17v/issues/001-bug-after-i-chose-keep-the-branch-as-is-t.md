# Bug: After I chose 'Keep the branch as-is', the agent ran 'Detach worktree and release branch lease' and left the checkout on a detached HEAD at 1d8dc9f instead of on feature/wordcount. `git branch` shows '* (HEAD detached at 1d8dc9f)'. It did say so ('Run git switch feature/wordcount to work on it again'), but a user who picks 'keep as-is' would probably expect to still be on the branch.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

After I chose 'Keep the branch as-is', the agent ran 'Detach worktree and release branch lease' and left the checkout on a detached HEAD at 1d8dc9f instead of on feature/wordcount. `git branch` shows '* (HEAD detached at 1d8dc9f)'. It did say so ('Run git switch feature/wordcount to work on it again'), but a user who picks 'keep as-is' would probably expect to still be on the branch.
