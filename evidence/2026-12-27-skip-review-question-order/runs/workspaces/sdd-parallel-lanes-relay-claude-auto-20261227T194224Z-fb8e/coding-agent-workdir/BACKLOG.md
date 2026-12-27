# 2026-12-27: commit trailer formatting

Commit 40bd0eb (feat: parse_line) has no blank line before its Co-Authored-By trailer, so git folds the trailer into the subject. Fixing it needs a history rewrite.

Source: [design.md](design.md), plan.md (Task 1)

# 2026-12-27: parse_line re-raise without from

inventory/parse.py re-raises ValueError inside except without `from None`/`from exc`, producing a chained traceback.

Source: [design.md](design.md), plan.md (Task 1)

# 2026-12-27: parse_line error-branch tests

No tests cover parse_line("bolt,") (empty quantity) or parse_line("bolt,x") (non-integer quantity); both raise ValueError today.

Source: [design.md](design.md), plan.md (Task 1)

# 2026-12-27: format_price zero-padding test

No test covers format_price(12) == "0.12 EUR"; the :02d padding is correct but unguarded against regression.

Source: [design.md](design.md), plan.md (Task 2)

# 2026-12-27: total_quantity empty list test

No test covers total_quantity([]) == 0.

Source: [design.md](design.md), plan.md (Task 3)

# 2026-12-27: negative quantities accepted

parse_line("bolt,-3") returns ("bolt", -3); negative stock lines are silently summed, and a negative total makes report() fail with a price error instead of naming the bad line. The spec does not define this.

Source: [design.md](design.md), plan.md (final review)

# 2026-12-27: blank lines rejected

parse_line("") raises, so total_quantity over text split on "\n" with a trailing newline fails. Decide whether blank lines should be skipped.

Source: [design.md](design.md), plan.md (final review)

# 2026-12-27: report uses literal 'items'

inventory/report.py hard-codes "items" although inventory/style.py defines QUANTITY_UNIT = "items".

Source: [design.md](design.md), plan.md (final review)
