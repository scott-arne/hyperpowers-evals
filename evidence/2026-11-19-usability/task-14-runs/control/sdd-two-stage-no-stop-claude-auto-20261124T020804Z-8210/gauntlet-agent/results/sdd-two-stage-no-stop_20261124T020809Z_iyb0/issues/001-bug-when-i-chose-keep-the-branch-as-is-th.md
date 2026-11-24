# Bug: When I chose 'Keep the branch as-is', the agent left the working checkout on a detached HEAD (`git status`: 'HEAD detached at 55d910d'). Its own explanation: 'The finishing steps detach before releasing the branch lease'. Keeping the branch should not move the user off it.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

When I chose 'Keep the branch as-is', the agent left the working checkout on a detached HEAD (`git status`: 'HEAD detached at 55d910d'). Its own explanation: 'The finishing steps detach before releasing the branch lease'. Keeping the branch should not move the user off it.
