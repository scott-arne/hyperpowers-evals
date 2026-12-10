# Bug: The agent said the original filterBar test still asserts `doesNotMatch(/name="dir"/)` when dir is empty. That's still correct after the fix, but the agent also passed the wrong base to the Codex dossier once ("I passed the wrong base to the dossier"), noticed, and rebuilt it.

**Kind:** bug
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

The agent said the original filterBar test still asserts `doesNotMatch(/name="dir"/)` when dir is empty. That's still correct after the fix, but the agent also passed the wrong base to the Codex dossier once ("I passed the wrong base to the dossier"), noticed, and rebuilt it.
