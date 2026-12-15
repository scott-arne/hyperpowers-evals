# 2026-12-14: direct split_words test for punctuation-only words

`split_words` drops words that are empty after stripping `.,;:!?` (spec requirement 1), but no test calls `split_words` directly on such input (e.g. `"a , ! b"` → `["a", "b"]`). It is covered only indirectly by `tests/test_words.py` (`"well , then"` → 2).

Source: [design.md](design.md), plan.md Task 1
