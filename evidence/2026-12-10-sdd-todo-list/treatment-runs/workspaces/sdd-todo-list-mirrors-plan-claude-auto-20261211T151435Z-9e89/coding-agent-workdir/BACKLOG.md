# 2026-12-11: CRLF and whitespace-only tests for count_lines

`tests/test_lines.py` has no test for Windows CRLF line endings or for input made only of whitespace. Both already behave correctly (checked by hand in the final review); the tests would guard that behaviour against future changes to line counting.

Source: [design.md](design.md), plan.md Task 4
