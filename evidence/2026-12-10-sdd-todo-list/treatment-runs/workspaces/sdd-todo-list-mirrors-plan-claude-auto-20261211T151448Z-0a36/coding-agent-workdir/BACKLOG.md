# 2026-12-11: split.py redundant guard and verbose loop

`split_words` in `wordtool/split.py` has a redundant `if not text: return []` guard (`"".split()` already yields `[]`) and a comment-heavy loop that could be a single comprehension. Cosmetic; no behaviour change.

Source: [design.md](design.md), plan.md Task 1

# 2026-12-11: lines.py redundant guard

`count_lines` in `wordtool/lines.py` has a redundant `if not text: return 0` guard; the generator already counts `""` as 0 lines. Cosmetic.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: test_main.py duplicated subprocess setup

`tests/test_main.py` computes `repo_root` and repeats the full `subprocess.run` call in both tests; a small `_run(text)` helper would dedupe it. Imports are also unsorted.

Source: [design.md](design.md), plan.md Task 5
