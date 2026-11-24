# Hours with no records appear with a count of zero

- Status: accepted
- Spec: docs/hyperpowers/specs/hourly-design.md (decision 3)
- Recorded: 2026-11-23; notes from the branch diff by a subagent at finish; plan docs/hyperpowers/plans/hourly.md removed at finish

## Decision

**Hours with no records appear with a count of zero.** The report is
always 24 lines, hours 0 to 23. Rejected: omitting empty hours, which
leaves every reader to fill the gaps and hides "no records" from "not
reported".

## What implementation changed

report_lines keeps a 24-slot counter initialised to zero and always emits all 24 hours, 0 to 23, in ascending order, so empty hours appear with count 0. tests/test_report.py checks that empty input gives 24 lines with hours 0 to 23 and every count 0. An out-of-range hour passed directly to report_lines is not guarded; parse_lines cannot produce one, and this was deferred as a minor finding.
