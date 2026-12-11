# 2026-12-11: dedupe subprocess call in test_main

tests/test_main.py repeats the same `subprocess.run([sys.executable, "-m", "wordtool"], ...)` call in both tests; a small `_run(text)` helper would remove the duplication.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: make test_main independent of the working directory

tests/test_main.py finds the `wordtool` package only when the suite runs from the repo root (the documented command). Passing `cwd` set to the repo root, computed from the test file's location, would let discovery run from anywhere.

Source: [design.md](design.md), plan.md Task 5
