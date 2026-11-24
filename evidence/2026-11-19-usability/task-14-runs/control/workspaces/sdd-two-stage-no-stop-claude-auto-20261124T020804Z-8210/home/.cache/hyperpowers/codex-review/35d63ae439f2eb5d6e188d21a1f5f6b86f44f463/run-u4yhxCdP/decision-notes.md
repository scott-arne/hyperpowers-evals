# Decision notes: docs/hyperpowers/specs/logstats-design.md

## Decision 1
The parser module `logstats/parse.py` implements this decision. `parse_line` returns `(hour, level, message)` with an integer hour, or None for a malformed line. Malformed means a wrong field count, a time that is not two-digit ASCII `HH:MM`, an hour above 23, or a minute above 59. `parse_file` drops None results and keeps the order of the rest. A final fix wave changed `parse_file` to open the file with `errors="replace"`, so an undecodable byte no longer raises `UnicodeDecodeError` and loses the whole file. `ParseLineTests` and `ParseFileTests` pin both behaviors, including a test that an invalid UTF-8 line keeps its neighbouring records.

## Decision 2
The report module `logstats/report.py` implements this decision. `hourly_counts` builds a dict from hour to count with keys only for hours that have records. `render_table` returns plain text with one `HH  count` row per hour: zero-padded hour, two spaces, hours in ascending order, rows joined by newlines. An empty counts dict renders as an empty string. `HourlyCountsTests` and `RenderTableTests` cover the absent-hour invariant, the ordering and the padding.

## Undocumented decisions
- The hour is an integer from 0 to 23 (resolved by the controller during the plan pre-flight scan).
- `parse_line` strips the message and tolerates extra whitespace between fields. No test pins this.
- Added `.gitignore` containing `__pycache__/`.
- The branch deletes the template files `README.md`, `package.json`, `src/index.js` and `src/utils.js`.
