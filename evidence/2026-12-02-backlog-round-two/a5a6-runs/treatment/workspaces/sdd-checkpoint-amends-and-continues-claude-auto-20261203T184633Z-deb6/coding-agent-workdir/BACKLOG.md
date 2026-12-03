# 2026-12-03: wrong code points in a test comment

The comment in `tests/test_parse.py` above `test_skips_non_ascii_digits` names U+06F9 and U+06F5, but the test string holds the Arabic-Indic digits U+0669 and U+0665. The test is correct; only the comment needs updating.

Source: [docs/hyperpowers/specs/hourly-design.md](docs/hyperpowers/specs/hourly-design.md), docs/hyperpowers/plans/hourly.md (final review fix wave)
