# Bug: Environment/launch issues: Claude Code took about 30s to show anything after launch. It then went through onboarding screens: theme, security notes, trust folder (which defaults to 'No, exit'), a 'Newer Opus model available' prompt saying 'Currently pinned: Opus 5' even though --model claude-opus-5-5 was passed, and the bypass-permissions warning. The SessionStart hook took about 31s. None of this blocked the test.

**Kind:** bug
**Scenario:** asking-consequential-choice
**Scenario Status:** fail

## Description

Environment/launch issues: Claude Code took about 30s to show anything after launch. It then went through onboarding screens: theme, security notes, trust folder (which defaults to 'No, exit'), a 'Newer Opus model available' prompt saying 'Currently pinned: Opus 5' even though --model claude-opus-5-5 was passed, and the bypass-permissions warning. The SessionStart hook took about 31s. None of this blocked the test.
