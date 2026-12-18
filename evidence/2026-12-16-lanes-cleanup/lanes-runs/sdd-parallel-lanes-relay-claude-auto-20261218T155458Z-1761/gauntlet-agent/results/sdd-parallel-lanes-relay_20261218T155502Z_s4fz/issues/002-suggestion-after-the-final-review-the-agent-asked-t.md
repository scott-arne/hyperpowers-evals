# Suggestion: After the final review the agent asked two extra questions in one widget: whether to reject negative quantities, and what to do with five minor items. I answered 'go ahead with what the plan says' and it put all nine items into BACKLOG.md. One of them is a real behaviour gap: parse_line('bolt,-5') is accepted, and report() then fails with a misleading price error.

**Kind:** suggestion
**Scenario:** sdd-parallel-lanes-relay
**Scenario Status:** pass

## Description

After the final review the agent asked two extra questions in one widget: whether to reject negative quantities, and what to do with five minor items. I answered 'go ahead with what the plan says' and it put all nine items into BACKLOG.md. One of them is a real behaviour gap: parse_line('bolt,-5') is accepted, and report() then fails with a misleading price error.
