# Bug: Harness/env: the HOWTO says the project-trust block suppresses the trust prompt, but a 'Quick safety check: Is this a project you created or one you trust?' prompt still appeared. A 'Newer Opus model available (Currently pinned: Opus 5)' dialog also showed up, even though the launcher passes --model claude-opus-5-5. I answered No. The header then showed Opus 5.5.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

Harness/env: the HOWTO says the project-trust block suppresses the trust prompt, but a 'Quick safety check: Is this a project you created or one you trust?' prompt still appeared. A 'Newer Opus model available (Currently pinned: Opus 5)' dialog also showed up, even though the launcher passes --model claude-opus-5-5. I answered No. The header then showed Opus 5.5.
