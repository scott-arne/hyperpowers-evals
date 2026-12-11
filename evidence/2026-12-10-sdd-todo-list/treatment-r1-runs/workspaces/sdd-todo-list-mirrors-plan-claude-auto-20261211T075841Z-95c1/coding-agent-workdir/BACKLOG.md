# 2026-12-11: simplify count_lines

`wordtool/lines.py` has a redundant `if not text: return 0` guard (`"".split("\n")` already counts as 0), and its counting loop could be `sum(1 for line in text.split("\n") if line.strip())`. Style only; behaviour is correct.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: share setup in test_main

`tests/test_main.py` repeats the repo-root computation and the `subprocess.run` call in both tests. A small helper would remove it; worth doing once more CLI tests are added.

Source: [design.md](design.md), plan.md Task 5
