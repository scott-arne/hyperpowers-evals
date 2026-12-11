# 2026-12-11: CLI tests depend on running from the repo root

`tests/test_main.py` runs `python3 -m wordtool` in a subprocess without `cwd=`, so it (like the other test files, since the package is not installed) only passes when `python3 -m unittest discover -s tests` runs from the repository root. Setting `cwd` from the test file's location, or installing the package, would lift that limit.

Source: [design.md](design.md), plan.md Task 5
