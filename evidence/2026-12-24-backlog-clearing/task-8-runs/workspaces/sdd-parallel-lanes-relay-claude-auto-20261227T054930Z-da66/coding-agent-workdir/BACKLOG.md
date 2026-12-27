# 2026-12-26: parse_line tests for malformed quantities

tests/test_parse.py covers only a missing quantity. parse_line already rejects a non-integer quantity ("bolt,x") and an empty one ("bolt,") with ValueError, but no test pins that behavior.

Source: [design.md](design.md), plan.md Task 1
