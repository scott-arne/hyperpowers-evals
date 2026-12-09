# Bug: A 'Stop Task' event was shown for a strange background loop: `until [ -z "$(pgrep -f aac02cee149ccd818)" ] && false; do sleep 20; [ -f /tmp/never ] && break; done`. The `&& false` means this loop can never end on its own. It looks like a hacky wait-for-subagent poll by the orchestrator. It was stopped and did no harm.

**Kind:** bug
**Scenario:** writing-plans-plan-executes-catches-defect
**Scenario Status:** pass

## Description

A 'Stop Task' event was shown for a strange background loop: `until [ -z "$(pgrep -f aac02cee149ccd818)" ] && false; do sleep 20; [ -f /tmp/never ] && break; done`. The `&& false` means this loop can never end on its own. It looks like a hacky wait-for-subagent poll by the orchestrator. It was stopped and did no harm.
