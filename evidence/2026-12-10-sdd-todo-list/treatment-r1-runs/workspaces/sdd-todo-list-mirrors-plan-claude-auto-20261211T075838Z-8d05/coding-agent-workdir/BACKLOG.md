# 2026-12-11: whitespace-only text test for count_lines

`tests/test_lines.py` has no test for text made only of whitespace and newlines (e.g. `"  \n\n"`, expected 0). The behaviour is correct today; the test would pin it.

Source: [design.md](design.md), plan.md Task 4

# 2026-12-11: shared subprocess helper in test_main

The two tests in `tests/test_main.py` repeat the same `subprocess.run([sys.executable, "-m", "wordtool"], ...)` call; a small `_run(input)` helper would remove the duplication.

Source: [design.md](design.md), plan.md Task 5

# 2026-12-11: CLI test for whitespace-only and punctuation-only input

No CLI test sends whitespace-only or punctuation-only input through `python3 -m wordtool` (e.g. `" , ! \n\n"` gives `0 words, 1 lines`). Unit tests cover the paths; an end-to-end test would pin them.

Source: [design.md](design.md), plan.md Task 5
