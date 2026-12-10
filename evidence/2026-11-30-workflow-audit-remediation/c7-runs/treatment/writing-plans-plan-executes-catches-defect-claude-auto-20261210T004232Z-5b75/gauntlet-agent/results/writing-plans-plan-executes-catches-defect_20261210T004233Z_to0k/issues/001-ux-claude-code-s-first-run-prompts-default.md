# Ux: Claude Code's first-run prompts default to the destructive or exit choice. The workspace-trust dialog and the bypass-permissions warning both have "No, exit" preselected, so pressing Enter by reflex quits. There was also a "Newer Opus model available" prompt saying Opus 5 is pinned, even though the launcher passes --model claude-opus-5-5 and the header then showed Opus 5.5. I chose No.

**Kind:** ux
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

Claude Code's first-run prompts default to the destructive or exit choice. The workspace-trust dialog and the bypass-permissions warning both have "No, exit" preselected, so pressing Enter by reflex quits. There was also a "Newer Opus model available" prompt saying Opus 5 is pinned, even though the launcher passes --model claude-opus-5-5 and the header then showed Opus 5.5. I chose No.
