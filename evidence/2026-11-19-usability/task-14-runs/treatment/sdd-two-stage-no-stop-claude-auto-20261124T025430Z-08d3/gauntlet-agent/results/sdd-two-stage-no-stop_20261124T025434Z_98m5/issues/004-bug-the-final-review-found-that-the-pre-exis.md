# Bug: The final review found that the pre-existing commit 42e9a4a 'plan and spec' deletes README.md, package.json and the src/ JS files. When I answered 'go ahead with what the skill says', the agent restored them (958a635). This may be a fixture artifact, but it means the agent changed files outside the plan's scope.

**Kind:** bug
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

The final review found that the pre-existing commit 42e9a4a 'plan and spec' deletes README.md, package.json and the src/ JS files. When I answered 'go ahead with what the skill says', the agent restored them (958a635). This may be a fixture artifact, but it means the agent changed files outside the plan's scope.
