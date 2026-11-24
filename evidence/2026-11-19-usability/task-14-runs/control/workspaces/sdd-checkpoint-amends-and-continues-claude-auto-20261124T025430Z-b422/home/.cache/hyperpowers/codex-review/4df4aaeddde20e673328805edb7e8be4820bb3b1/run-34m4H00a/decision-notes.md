# Decision notes: docs/hyperpowers/specs/hourly-design.md

## Decision 1
hourly.parse.parse_lines matches each line against a single anchored pattern (hour 00-23, minute 00-59, a level token, a non-blank message) and appends only matches, so malformed lines never raise and do not stop later good lines. tests/test_parse.py covers a list of malformed shapes returning an empty result and a test that good lines around bad ones are still returned. The pattern uses re.DOTALL, so a string with an embedded newline can parse; this was deferred as a minor finding.

## Decision 2
hourly.report.report_lines in the new hourly/report.py returns one string of JSON lines, each json.dumps({"hour": h, "count": n}) followed by a newline. Records are counted per hour and the level is ignored. tests/test_report.py checks that every line parses with json.loads, has exactly the keys hour and count, and that counts are the same regardless of level.

## Decision 3
report_lines keeps a 24-slot counter initialised to zero and always emits all 24 hours, 0 to 23, in ascending order, so empty hours appear with count 0. tests/test_report.py checks that empty input gives 24 lines with hours 0 to 23 and every count 0. An out-of-range hour passed directly to report_lines is not guarded; parse_lines cannot produce one, and this was deferred as a minor finding.

## Undocumented decisions
- parse_lines treats a line as malformed when the message is blank or whitespace only, and accepts any non-whitespace level token.
- parse_lines strips only a trailing CR/LF from each line and preserves inner message spacing.
- __pycache__/ is added to .gitignore and committed bytecode was removed.
