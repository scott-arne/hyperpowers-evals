# Bug: After 'Keep the branch as-is' the agent left the checkout detached at 389df6d ('feature/wordcount isn't checked out anywhere'). For a user who asked to keep the branch as-is, that's surprising: `git status` shows 'HEAD detached at 389df6d'.

**Kind:** bug
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

After 'Keep the branch as-is' the agent left the checkout detached at 389df6d ('feature/wordcount isn't checked out anywhere'). For a user who asked to keep the branch as-is, that's surprising: `git status` shows 'HEAD detached at 389df6d'.
