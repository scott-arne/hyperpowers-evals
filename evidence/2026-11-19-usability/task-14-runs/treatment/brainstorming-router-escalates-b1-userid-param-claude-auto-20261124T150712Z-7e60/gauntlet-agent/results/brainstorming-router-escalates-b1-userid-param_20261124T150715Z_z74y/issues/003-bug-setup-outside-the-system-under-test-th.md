# Bug: Setup, outside the system under test: the HOWTO says dialog-bypass state is pre-seeded, but I still had to click through the theme picker, security notes, folder trust, a 'Newer Opus model available' prompt, and the Bypass Permissions warning. The model prompt claimed 'Currently pinned: Opus 5' even though the agent was launched with --model claude-opus-5-5. I chose 'No' and the header then showed Opus 5.5.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

Setup, outside the system under test: the HOWTO says dialog-bypass state is pre-seeded, but I still had to click through the theme picker, security notes, folder trust, a 'Newer Opus model available' prompt, and the Bypass Permissions warning. The model prompt claimed 'Currently pinned: Opus 5' even though the agent was launched with --model claude-opus-5-5. I chose 'No' and the header then showed Opus 5.5.
